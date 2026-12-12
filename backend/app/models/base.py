from datetime import UTC, datetime

from sqlalchemy import ARRAY as GENERICARRAY
from sqlalchemy import MetaData
from sqlalchemy.dialects.postgresql import ARRAY, INET, JSONB
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.ext.asyncio import AsyncAttrs
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import DeclarativeBase

NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


def utc_now() -> datetime:
    return datetime.now(UTC)


@compiles(PGUUID, "sqlite")
def _compile_pguuid_sqlite(element, compiler, **kw):
    return "CHAR(36)"


@compiles(JSONB, "sqlite")
def _compile_jsonb_sqlite(element, compiler, **kw):
    return "JSON"


@compiles(INET, "sqlite")
def _compile_inet_sqlite(element, compiler, **kw):
    return "VARCHAR(45)"


@compiles(ARRAY, "sqlite")
@compiles(GENERICARRAY, "sqlite")
def _compile_array_sqlite(element, compiler, **kw):
    return "JSON"


class Base(AsyncAttrs, DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)

    def __getattribute__(self, name: str):
        if name == "metadata" and self.__class__ is not Base:
            try:
                return object.__getattribute__(self, "metadata_")
            except AttributeError:
                pass
        return super().__getattribute__(name)
