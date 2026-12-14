from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.database import get_session
from app.models.payment import PaymentMethod
from app.models.user import User
from app.schemas.payment import PaymentMethodCreate, PaymentMethodResponse

router = APIRouter(prefix="/payment-methods", tags=["payment-methods"])

DEFAULT_METHODS: list[tuple[str, str]] = [
    ("card", "Carte bancaire"),
    ("bank_transfer", "Virement bancaire"),
    ("cash", "Espèces"),
    ("check", "Chèque"),
]


async def _ensure_default_methods(db: AsyncSession, organization_id) -> list[PaymentMethod]:
    result = await db.execute(
        select(PaymentMethod)
        .where(PaymentMethod.organization_id == organization_id)
        .order_by(PaymentMethod.name)
    )
    methods = list(result.scalars().all())
    if methods:
        return methods
    methods = [
        PaymentMethod(
            organization_id=organization_id,
            type=method_type,
            name=name,
            is_default=(index == 0),
        )
        for index, (method_type, name) in enumerate(DEFAULT_METHODS)
    ]
    for method in methods:
        db.add(method)
    await db.flush()
    return methods


@router.get("/", response_model=list[PaymentMethodResponse])
async def list_payment_methods(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    return await _ensure_default_methods(db, current_user.organization_id)


@router.post("/", response_model=PaymentMethodResponse, status_code=status.HTTP_201_CREATED)
async def create_payment_method(
    data: PaymentMethodCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    method = PaymentMethod(
        organization_id=current_user.organization_id,
        type=data.type,
        name=data.name,
        is_default=data.is_default,
        last4=data.last4,
        brand=data.brand,
    )
    db.add(method)
    await db.flush()
    await db.refresh(method)
    return method
