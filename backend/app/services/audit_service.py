"""Écriture des AuditLog (roadmap 4.6).

L'audit est best-effort : l'écriture se fait dans un SAVEPOINT et un échec
ne doit jamais faire échouer l'opération métier principale.
"""

from __future__ import annotations

import logging
from datetime import date, datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog
from app.models.user import User

logger = logging.getLogger(__name__)


def _serialize_value(value: Any) -> Any:
    """Convertit Decimal/datetime/UUID en str pour que old/new soient JSON-sérialisables."""
    if isinstance(value, dict):
        return {key: _serialize_value(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_serialize_value(item) for item in value]
    if isinstance(value, Decimal):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, UUID):
        return str(value)
    return value


async def write_audit_log(
    db: AsyncSession,
    *,
    user: User,
    action: str,
    resource_type: str,
    resource_id: UUID | None = None,
    old_value: Any = None,
    new_value: Any = None,
) -> None:
    """Écrit un AuditLog dans un SAVEPOINT; ne lève jamais d'exception."""
    try:
        entry = AuditLog(
            user_id=getattr(user, "id", None),
            organization_id=getattr(user, "organization_id", None),
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            old_value=_serialize_value(old_value),
            new_value=_serialize_value(new_value),
        )
        async with db.begin_nested():
            db.add(entry)
            await db.flush()
    except Exception:
        logger.exception(
            "Failed to write audit log (action=%s, resource_type=%s, resource_id=%s)",
            action,
            resource_type,
            resource_id,
        )
