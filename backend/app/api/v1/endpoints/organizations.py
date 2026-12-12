"""Endpoints organisations (mono-organisation en mode desktop, multi supportée)."""

import re
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Body, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import serialize_model
from app.api.v1.endpoints.users import user_dict
from app.config import settings
from app.core.security import get_current_user
from app.database import get_session
from app.models.organization import Organization
from app.models.user import User

router = APIRouter(prefix="/organizations", tags=["organizations"])


def _slug(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", (name or "organisation").lower()).strip("-")
    return slug or "organisation"


async def org_dict(db: AsyncSession, org: Organization) -> dict:
    data = serialize_model(org)
    count = (
        await db.execute(select(func.count()).select_from(User).where(User.organization_id == org.id))
    ).scalar() or 0
    data.update({"slug": _slug(org.name), "member_count": int(count), "plan": "desktop"})
    return data


def _visible_orgs_query(user: User):
    query = select(Organization).where(Organization.deleted_at.is_(None))
    if not getattr(settings, "auth_disabled", False) and not user.is_superadmin:
        query = query.where(Organization.id == user.organization_id)
    return query.order_by(Organization.created_at.asc())


@router.get("/")
async def list_organizations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(_visible_orgs_query(current_user))
    return [await org_dict(db, org) for org in result.scalars().all()]


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_organization(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    name = str(payload.get("name") or "Nouvelle organisation").strip()
    org = Organization(
        name=name,
        legal_name=payload.get("legal_name"),
        siret=(str(payload["siret"]).replace(" ", "") if payload.get("siret") else None),
        siren=payload.get("siren"),
        vat_number=payload.get("vat_number"),
        rcs_number=payload.get("rcs_number"),
        address_line1=payload.get("address_line1"),
        address_line2=payload.get("address_line2"),
        postal_code=payload.get("postal_code"),
        city=payload.get("city"),
        country=str(payload.get("country") or "FR").upper()[:2],
        phone=payload.get("phone"),
        email=payload.get("email"),
        website=payload.get("website"),
        currency=str(payload.get("currency") or "EUR").upper()[:3],
        fiscal_year_start=payload.get("fiscal_year_start") or 1,
    )
    db.add(org)
    await db.flush()
    if not current_user.organization_id:
        current_user.organization_id = org.id
        await db.flush()
    return await org_dict(db, org)


@router.get("/{organization_id}")
async def get_organization(
    organization_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        _visible_orgs_query(current_user).where(Organization.id == organization_id)
    )
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return await org_dict(db, org)


@router.get("/{organization_id}/members")
async def list_members(
    organization_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_result = await db.execute(
        _visible_orgs_query(current_user).where(Organization.id == organization_id)
    )
    if not org_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Organization not found")
    result = await db.execute(
        select(User)
        .where(User.organization_id == organization_id, User.deleted_at.is_(None))
        .order_by(User.created_at.asc())
    )
    return [user_dict(u) for u in result.scalars().all()]


@router.put("/{organization_id}")
@router.patch("/{organization_id}")
async def update_organization(
    organization_id: UUID,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        _visible_orgs_query(current_user).where(Organization.id == organization_id)
    )
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    for key in (
        "name", "legal_name", "siren", "vat_number", "rcs_number", "address_line1",
        "address_line2", "postal_code", "city", "phone", "email", "website",
        "logo_url", "date_format", "number_format",
    ):
        if key in payload and payload[key] is not None:
            setattr(org, key, payload[key])
    if payload.get("siret"):
        org.siret = str(payload["siret"]).replace(" ", "")
    if payload.get("country"):
        org.country = str(payload["country"]).upper()[:2]
    if payload.get("currency"):
        org.currency = str(payload["currency"]).upper()[:3]
    if payload.get("fiscal_year_start"):
        org.fiscal_year_start = int(payload["fiscal_year_start"])
    org.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return await org_dict(db, org)


@router.delete("/{organization_id}")
async def delete_organization(
    organization_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        _visible_orgs_query(current_user).where(Organization.id == organization_id)
    )
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    org.deleted_at = datetime.now(timezone.utc)
    org.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return await org_dict(db, org)
