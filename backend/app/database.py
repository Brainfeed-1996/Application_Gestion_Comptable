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


async def init_db():
    if _is_sqlite():
        _adapt_metadata_for_sqlite()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def create_tables():
    if _is_sqlite():
        _adapt_metadata_for_sqlite()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def close_database():
    await engine.dispose()
