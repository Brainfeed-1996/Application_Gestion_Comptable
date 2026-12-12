import logging
from datetime import UTC, datetime, timedelta
from uuid import UUID, uuid4

import bcrypt
import pyotp
import redis.asyncio as redis
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_session
from app.models.organization import Organization
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)
redis_client: redis.Redis | None = None
logger = logging.getLogger(__name__)
# Fallback mémoire-processus de la blacklist (Redis absent : dev local, exe desktop).
_local_blacklist: set[str] = set()


async def get_redis_client() -> redis.Redis:
    global redis_client
    if redis_client is None:
        redis_client = redis.from_url(
            settings.redis_url,
            encoding="utf-8",
            decode_responses=True,
            socket_connect_timeout=2,
            socket_timeout=2,
        )
    return redis_client


def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, hash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hash.encode("utf-8"))


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(UTC) + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(UTC),
        "sub": str(to_encode.get("sub", "")),
        "jti": str(uuid4())
    })
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def create_refresh_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(UTC) + (expires_delta or timedelta(days=settings.refresh_token_expire_days))
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(UTC),
        "sub": str(to_encode.get("sub", "")),
        "jti": str(uuid4()),
        "type": "refresh"
    })
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


async def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
        return payload
    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from e


async def blacklist_token(jti: str) -> None:
    _local_blacklist.add(jti)
    try:
        client = await get_redis_client()
        await client.setex(f"blacklist:{jti}", timedelta(days=settings.refresh_token_expire_days), "1")
    except Exception:  # Redis absent (dev/desktop): le fallback mémoire suffit
        logger.warning("Redis injoignable: blacklist JWT en mémoire-processus uniquement")


async def is_token_blacklisted(jti: str) -> bool:
    if jti in _local_blacklist:
        return True
    try:
        client = await get_redis_client()
        return await client.exists(f"blacklist:{jti}") > 0
    except Exception:  # fail-open: sans Redis, seuls les tokens révoqués
        # dans ce processus (fallback ci-dessus) sont rejetés; ne jamais 500 l'API auth.
        logger.warning("Redis injoignable: vérification blacklist JWT en mode dégradé")
        return False


async def _ensure_demo_org(db: AsyncSession):
    """Organisation démo unique du mode sans-connexion (créée au premier usage)."""
    result = await db.execute(select(Organization).limit(1))
    org = result.scalars().first()
    if not org:
        org = Organization(name="Ma PME (démo)", country="FR", currency="EUR")
        db.add(org)
        await db.flush()
    return org


async def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_session),
) -> User:
    if getattr(settings, "auth_disabled", False):
        # Accès direct sans connexion : utilisateur démo admin + organisation démo.
        org = await _ensure_demo_org(db)
        result = await db.execute(select(User).where(User.email == "demo@comptable.local"))
        user = result.scalar_one_or_none()
        if not user:
            user = User(
                email="demo@comptable.local",
                password_hash=get_password_hash("demo"),
                first_name="Demo",
                last_name="Admin",
                is_active=True,
                is_superadmin=True,
                email_verified=True,
                role="admin",
                organization_id=org.id,
            )
            db.add(user)
            await db.flush()
        elif user.organization_id is None:
            user.organization_id = org.id
            await db.flush()
        return user
    # token path
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = await decode_token(token)
    jti = payload.get("jti")
    if jti and await is_token_blacklisted(jti):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if payload.get("type") == "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token type invalide: acces attendu",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
            headers={"WWW-Authenticate": "Bearer"},
        )
    result = await db.execute(select(User).where(User.id == UUID(user_id)))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User is inactive",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


async def get_current_org(
    org_id: UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session)
) -> Organization:
    result = await db.execute(select(Organization).where(Organization.id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found",
        )
    if not (
        getattr(settings, "auth_disabled", False)
        or getattr(user, "is_superadmin", False)
        or getattr(user, "organization_id", None) == org_id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organization access denied",
        )
    return org


def require_role(*roles: str):
    async def role_checker(user: User = Depends(get_current_user)) -> User:
        if getattr(settings, "auth_disabled", False) or getattr(user, "is_superadmin", False):
            return user
        if getattr(user, "role", None) not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Required role: {', '.join(roles)}"
            )
        return user
    return role_checker


def generate_otp(secret: str | None = None) -> tuple[str, str]:
    if secret is None:
        secret = pyotp.random_base32()
    totp = pyotp.TOTP(secret)
    token = totp.now()
    return secret, token


def verify_otp(secret: str, token: str) -> bool:
    totp = pyotp.TOTP(secret)
    return totp.verify(token, valid_window=1)
