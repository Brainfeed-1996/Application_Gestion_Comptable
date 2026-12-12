"""Endpoints utilisateurs (profils, compat alias historiques)."""

from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import resolve_org_id, to_uuid
from app.core.security import get_current_user, get_password_hash
from app.database import get_session
from app.models.user import User
from app.services.audit_service import write_audit_log

router = APIRouter(prefix="/users", tags=["users"])


def user_dict(user: User) -> dict:
    full_name = f"{user.first_name or ''} {user.last_name or ''}".strip()
    return {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "full_name": full_name or user.email,
        "name": full_name or user.email,
        "phone": user.phone,
        "avatar_url": user.avatar_url,
        "locale": user.locale,
        "timezone": user.timezone,
        "is_active": user.is_active,
        "is_verified": user.email_verified,
        "email_verified": user.email_verified,
        "is_superuser": bool(user.is_superadmin),
        "is_superadmin": bool(user.is_superadmin),
        "role": user.role or "user",
        "organization_id": user.organization_id,
        "organization_ids": [user.organization_id] if user.organization_id else [],
        "two_factor_enabled": user.two_factor_enabled,
        "last_login_at": user.last_login_at,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
    }


def _apply_name(user: User, payload: dict) -> None:
    if payload.get("first_name") is not None:
        user.first_name = payload["first_name"]
    if payload.get("last_name") is not None:
        user.last_name = payload["last_name"]
    full = payload.get("full_name") or payload.get("name")
    if full and payload.get("first_name") is None and payload.get("last_name") is None:
        parts = str(full).strip().split(" ", 1)
        user.first_name = parts[0] or None
        user.last_name = parts[1] if len(parts) > 1 else None


def _is_admin(current_user: User) -> bool:
    return bool(
        getattr(current_user, "is_superadmin", False)
        or getattr(current_user, "role", None) == "admin"
    )


def _can_manage(current_user: User, target_id: UUID) -> bool:
    return _is_admin(current_user) or current_user.id == target_id


@router.get("/")
async def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(
        select(User)
        .where(User.deleted_at.is_(None))
        .where((User.organization_id == org_id) | (User.id == current_user.id))
        .order_by(User.created_at.asc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    return [user_dict(u) for u in result.scalars().all()]


@router.get("/me")
async def me(current_user: User = Depends(get_current_user)):
    return user_dict(current_user)


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_user(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    if not _is_admin(current_user):
        raise HTTPException(status_code=403, detail="Admin privileges required to create users")
    email = str(payload.get("email") or "").strip().lower()
    if not email or "@" not in email:
        raise HTTPException(status_code=422, detail="Valid email is required")
    existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")
    password = str(payload.get("password") or "")
    if len(password) < 8:
        raise HTTPException(status_code=422, detail="Password must be at least 8 characters")
    org_id = await resolve_org_id(db, current_user)
    user = User(
        email=email,
        password_hash=get_password_hash(password),
        is_active=True,
        email_verified=True,
        role=str(payload.get("role") or "user"),
        organization_id=org_id,
        phone=payload.get("phone"),
        locale=payload.get("locale") or "fr",
        timezone=payload.get("timezone") or "Europe/Paris",
    )
    _apply_name(user, payload)
    db.add(user)
    await db.flush()
    await write_audit_log(
        db,
        user=current_user,
        action="user.create",
        resource_type="users",
        resource_id=user.id,
    )
    return user_dict(user)


@router.get("/{user_id}")
async def get_user(
    user_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(select(User).where(User.id == user_id, User.deleted_at.is_(None)))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if (
        user.id != current_user.id
        and not getattr(current_user, "is_superadmin", False)
        and user.organization_id != current_user.organization_id
    ):
        raise HTTPException(status_code=404, detail="User not found")
    return user_dict(user)


@router.put("/{user_id}")
@router.patch("/{user_id}")
async def update_user(
    user_id: UUID,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(select(User).where(User.id == user_id, User.deleted_at.is_(None)))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not _can_manage(current_user, user.id):
        raise HTTPException(status_code=403, detail="Forbidden")
    tracked_fields = [
        key
        for key in ("email", "role", "is_active")
        if key in payload and payload[key] is not None
    ]
    old_value = {key: getattr(user, key, None) for key in tracked_fields}
    _apply_name(user, payload)
    for key in ("email", "phone", "avatar_url", "locale", "timezone"):
        if key in payload and payload[key] is not None:
            setattr(user, key, payload[key])
    if _is_admin(current_user):
        for key in ("role", "is_active", "two_factor_enabled"):
            if key in payload and payload[key] is not None:
                setattr(user, key, payload[key])
        if payload.get("organization_id"):
            user.organization_id = to_uuid(payload["organization_id"]) or user.organization_id
    if payload.get("password"):
        if len(str(payload["password"])) < 8:
            raise HTTPException(status_code=422, detail="Password must be at least 8 characters")
        user.password_hash = get_password_hash(str(payload["password"]))
    user.updated_at = datetime.now(timezone.utc)
    await db.flush()
    await write_audit_log(
        db,
        user=current_user,
        action="user.update",
        resource_type="users",
        resource_id=user.id,
        old_value=old_value,
        new_value={key: getattr(user, key, None) for key in tracked_fields},
    )
    return user_dict(user)


@router.delete("/{user_id}")
async def delete_user(
    user_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    if not _is_admin(current_user):
        raise HTTPException(status_code=403, detail="Admin privileges required to delete users")
    user.deleted_at = datetime.now(timezone.utc)
    user.is_active = False
    user.updated_at = datetime.now(timezone.utc)
    await db.flush()
    await write_audit_log(
        db,
        user=current_user,
        action="user.delete",
        resource_type="users",
        resource_id=user.id,
    )
    return user_dict(user)
