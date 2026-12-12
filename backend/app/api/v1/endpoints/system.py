import logging
from datetime import UTC, datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core.security import get_current_user, get_redis_client, require_role
from app.database import get_session
from app.models.user import User

router = APIRouter(prefix="/system", tags=["system"])

logger = logging.getLogger(__name__)
ALLOWED_TABLES = {"users", "organizations", "accounts", "invoices", "transactions", "payments"}


@router.get("/health/db")
async def check_database_health(
    db: AsyncSession = Depends(get_session),
):
    try:
        result = await db.execute(text("SELECT 1"))
        result.scalar()
        return {
            "status": "ok",
            "database": "connected",
            "checked_at": datetime.now(UTC).isoformat(),
        }
    except Exception as exc:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database unavailable",
        ) from exc


@router.get("/health/redis")
async def check_redis_health(
    current_user: User = Depends(get_current_user),
):
    try:
        client = await get_redis_client()
        pong = await client.ping()
        return {
            "status": "ok" if pong else "error",
            "redis": "connected" if pong else "disconnected",
            "checked_at": datetime.now(UTC).isoformat(),
        }
    except Exception as exc:
        logger.exception("Redis health check failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Redis unavailable",
        ) from exc


@router.get("/stats")
async def get_application_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    counts = {}
    for table in sorted(ALLOWED_TABLES):
        try:
            result = await db.execute(text(f"SELECT count(*) FROM {table}"))
            counts[table] = result.scalar() or 0
        except Exception:
            logger.exception("Failed to count rows for table %s", table)
            counts[table] = 0

    return {
        "application": settings.project_name,
        "version": settings.version,
        "environment": settings.environment,
        "database": "connected",
        "tables": counts,
        "generated_at": datetime.now(UTC).isoformat(),
    }


@router.post("/clear-cache")
async def clear_cache(
    current_user: User = Depends(require_role("admin")),
):
    try:
        client = await get_redis_client()
        await client.flushdb()
        return {"status": "ok", "message": "Cache cleared"}
    except Exception as exc:
        logger.exception("Failed to clear cache")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Failed to clear cache",
        ) from exc


@router.get("/version")
async def get_version():
    return {
        "application": settings.project_name,
        "version": settings.version,
        "environment": settings.environment,
        "api_prefix": settings.api_prefix,
    }
