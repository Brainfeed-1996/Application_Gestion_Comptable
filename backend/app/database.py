from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from .config import settings
from .models import Base

engine = create_async_engine(
    settings.database_url,
    echo=False,
    future=True,
    connect_args={"check_same_thread": False} if "sqlite" in settings.database_url else {},
    pool_pre_ping=True,
)

async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

AsyncSessionLocal = async_session_maker

async def get_session() -> AsyncSession:
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise


def _adapt_metadata_for_sqlite() -> None:
    """Retire les éléments PostgreSQL incompatibles avec SQLite avant create_all.

    - CheckConstraints regex PG (`col ~ '^[A-Z]{3}$'`) : SQLite n'a pas d'opérateur `~`.
    - server_default gen_random_uuid() : fonction absente de SQLite (le default
      Python `uuid4` des colonnes id prend le relais).
    N'affecte que le mode SQLite (desktop) ; PostgreSQL garde toutes les contraintes.
    """
    from sqlalchemy import CheckConstraint, DefaultClause
    from sqlalchemy import text as sa_text

    for table in Base.metadata.tables.values():
        for constraint in list(table.constraints):
            if isinstance(constraint, CheckConstraint) and "~" in str(constraint.sqltext):
                table.constraints.discard(constraint)
        for column in table.columns:
            if column.server_default is None:
                continue
            arg_text = str(getattr(column.server_default, "arg", ""))
            if "gen_random_uuid" in arg_text:
                column.server_default = None
            elif "::" in arg_text:
                # Casts PG ('[]'::jsonb) -> valeur nue acceptée par SQLite
                import re

                cleaned = re.sub(r"::[A-Za-z_][A-Za-z0-9_]*", "", arg_text)
                column.server_default = DefaultClause(sa_text(cleaned))


def _is_sqlite() -> bool:
    return "sqlite" in settings.database_url


def _sqlite_default_sql(column) -> str | None:
    """Traduit le server_default d'une colonne en DEFAULT SQL sûr pour ALTER TABLE ADD COLUMN (SQLite)."""
    if column.server_default is None:
        return None
    arg = column.server_default.arg
    if isinstance(arg, str):
        return "'" + arg.replace("'", "''") + "'"
    text_arg = str(arg).strip()
    lowered = text_arg.lower()
    if lowered.startswith("now(") or lowered in (
        "current_timestamp",
        "current_date",
        "current_time",
    ):
        # Interdit par SQLite dans ADD COLUMN : le default Python du modèle
        # (utc_now...) prend le relais à l'insert.
        return None
    if lowered == "true":
        return "1"
    if lowered == "false":
        return "0"
    return text_arg


def _add_missing_columns_sync(conn) -> None:
    """Ajoute aux tables existantes les colonnes des modèles qui leur manquent.

    create_all ne modifie jamais une table existante : sans ce rattrapage, une base
    SQLite créée par une version antérieure (exe desktop, dev local) reste sur
    l'ancien schéma (ex. created_at/updated_at ajoutés aux modèles bilan) et les
    requêtes échouent en 500 OperationalError. Échec par colonne toléré (loggé).
    """
    import logging

    from sqlalchemy import inspect, text

    log = logging.getLogger(__name__)
    inspector = inspect(conn)
    existing_tables = set(inspector.get_table_names())
    for table in Base.metadata.sorted_tables:
        if table.name not in existing_tables:
            continue
        existing_columns = {c["name"] for c in inspector.get_columns(table.name)}
        for column in table.columns:
            if column.name in existing_columns or column.primary_key:
                continue
            try:
                col_type = column.type.compile(dialect=conn.dialect)
                default_sql = _sqlite_default_sql(column)
                parts = [f'"{column.name}"', str(col_type)]
                if not column.nullable and default_sql is not None:
                    parts.append("NOT NULL")
                if default_sql is not None:
                    parts.append(f"DEFAULT {default_sql}")
                ddl = f'ALTER TABLE "{table.name}" ADD COLUMN ' + " ".join(parts)
                conn.execute(text(ddl))
                log.warning(
                    "Colonne ajoutée par migration de rattrapage: %s.%s",
                    table.name,
                    column.name,
                )
            except Exception:
                log.warning(
                    "Migration de rattrapage impossible pour %s.%s (colonne ignorée)",
                    table.name,
                    column.name,
                    exc_info=True,
                )


async def init_db():
    if _is_sqlite():
        _adapt_metadata_for_sqlite()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        if _is_sqlite():
            await conn.run_sync(_add_missing_columns_sync)


async def create_tables():
    if _is_sqlite():
        _adapt_metadata_for_sqlite()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        if _is_sqlite():
            await conn.run_sync(_add_missing_columns_sync)


async def close_database():
    await engine.dispose()
