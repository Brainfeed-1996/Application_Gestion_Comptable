"""Dépendances et utilitaires partagés des endpoints v1.

- Sérialisation manuelle des modèles SQLAlchemy (évite les désaccords
  modèle/schéma historiques : tax_type/type, metadata/metadata_, number...).
- Résolution de l'organisation/du compte par défaut en mode desktop
  sans-connexion (AUTH_DISABLED) : organisation « Ma PME (démo) » unique.
"""

from decimal import Decimal
from typing import Any, Optional
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core.exceptions import ForbiddenException
from app.models.account import Account
from app.models.organization import Organization
from app.models.user import User


def to_uuid(value) -> Optional[UUID]:
    """Convertit une valeur (str ou UUID) en UUID, None si invalide/absente."""
    if value is None:
        return None
    if isinstance(value, UUID):
        return value
    try:
        return UUID(str(value))
    except (ValueError, TypeError, AttributeError):
        return None


def serialize_model(obj: Any, extra: Optional[dict] = None) -> dict:
    """Convertit un modèle SQLAlchemy en dict JSON-sérialisable (clés = noms de colonnes)."""
    data: dict[str, Any] = {}
    table = getattr(obj, "__table__", None)
    if table is not None:
        for column in table.columns:
            key = column.key
            out_key = "metadata" if key == "metadata_" else key
            try:
                value = getattr(obj, key)
            except Exception:
                value = None
            data[out_key] = value
    if extra:
        data.update(extra)
    return data


async def resolve_org_id(db: AsyncSession, user: User) -> Optional[UUID]:
    """Organisation de travail de l'utilisateur (créée en mode démo si besoin)."""
    org_id = getattr(user, "organization_id", None)
    if org_id:
        return org_id
    if not getattr(settings, "auth_disabled", False):
        raise ForbiddenException(
            "Aucune organisation rattachée à cet utilisateur: créez-en une via POST /organizations"
        )
    result = await db.execute(select(Organization).limit(1))
    org = result.scalars().first()
    if not org:
        org = Organization(name="Ma PME (démo)", country="FR", currency="EUR")
        db.add(org)
        await db.flush()
    try:
        user.organization_id = org.id  # type: ignore[attr-defined]
        await db.flush()
    except Exception:
        await db.rollback()
        raise
    return org.id


async def ensure_default_account(db: AsyncSession, organization_id: UUID) -> Account:
    """Compte bancaire principal par défaut (créé au premier usage desktop)."""
    result = await db.execute(
        select(Account)
        .where(Account.organization_id == organization_id, Account.deleted_at.is_(None))
        .order_by(Account.created_at.asc())
        .limit(1)
    )
    account = result.scalars().first()
    if not account:
        account = Account(
            organization_id=organization_id,
            name="Compte bancaire principal",
            account_type="bank",
            currency="EUR",
            opening_balance=Decimal("0"),
            current_balance=Decimal("0"),
        )
        db.add(account)
        await db.flush()
    return account


async def paginate(db: AsyncSession, query, page: int, limit: int):
    """Exécute une requête paginée ; retourne (items, total)."""
    count_query = query.with_only_columns(func.count()).order_by(None)
    total = (await db.execute(count_query)).scalar() or 0
    items_query = query.order_by(None).offset((page - 1) * limit).limit(limit)
    result = await db.execute(items_query)
    return result.scalars().all(), int(total)
