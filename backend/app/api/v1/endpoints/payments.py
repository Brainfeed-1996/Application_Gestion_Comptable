from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.database import get_session
from app.models.user import User
from app.repositories.payment import PaymentRepository
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentStatusUpdate,
    PaymentUpdate,
)
from app.services.audit_service import write_audit_log

router = APIRouter(prefix="/payments", tags=["payments"])


@router.get("/", response_model=list[PaymentResponse])
async def list_payments(
    invoice_id: UUID | None = Query(None),
    status: str | None = Query(None),
    payment_type: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = PaymentRepository(db)
    payments, _total = await repo.list(
        organization_id=current_user.organization_id,
        invoice_id=invoice_id,
        status=status,
        payment_type=payment_type,
        page=page,
        limit=limit,
    )
    return payments


@router.post("/", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def create_payment(
    data: PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = PaymentRepository(db)
    try:
        payment = await repo.create(current_user.organization_id, data)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)
        ) from exc
    await write_audit_log(
        db,
        user=current_user,
        action="payment.create",
        resource_type="payments",
        resource_id=payment.id,
        new_value={
            "amount": payment.amount,
            "status": payment.status,
            "currency": payment.currency,
        },
    )
    return payment


@router.put("/{payment_id}", response_model=PaymentResponse)
async def update_payment(
    payment_id: UUID,
    data: PaymentUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = PaymentRepository(db)
    payment = await repo.get_by_id(payment_id, current_user.organization_id)
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )
    payment = await repo.update(payment, data)
    await write_audit_log(
        db,
        user=current_user,
        action="payment.update",
        resource_type="payments",
        resource_id=payment.id,
        new_value={
            "reference": payment.external_id,
            "metadata_": payment.metadata_,
        },
    )
    return payment


@router.delete("/{payment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_payment(
    payment_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = PaymentRepository(db)
    payment = await repo.get_by_id(payment_id, current_user.organization_id)
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )
    old_value = {
        "amount": payment.amount,
        "status": payment.status,
        "invoice_id": payment.invoice_id,
    }
    await repo.delete(payment)
    await write_audit_log(
        db,
        user=current_user,
        action="payment.delete",
        resource_type="payments",
        resource_id=payment_id,
        old_value=old_value,
    )
    return None


@router.put("/{payment_id}/status", response_model=PaymentResponse)
async def update_payment_status(
    payment_id: UUID,
    data: PaymentStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = PaymentRepository(db)
    payment = await repo.get_by_id(payment_id, current_user.organization_id)
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )
    old_status = payment.status
    try:
        payment = await repo.update_status(payment, data.status)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)
        ) from exc
    await write_audit_log(
        db,
        user=current_user,
        action=(
            "payment.complete"
            if payment.status == "completed"
            else "payment.status_change"
        ),
        resource_type="payments",
        resource_id=payment.id,
        old_value={"status": old_status},
        new_value={
            "status": payment.status,
            "amount": payment.amount,
            "currency": payment.currency,
            "invoice_id": payment.invoice_id,
        },
    )
    return payment
