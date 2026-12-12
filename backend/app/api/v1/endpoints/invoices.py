from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_session
from app.core.security import get_current_user
from app.models.user import User
from app.repositories.invoice import InvoiceRepository
from app.schemas.invoice import (
    InvoiceResponse,
    InvoiceCreate,
    InvoiceStatusUpdate,
)
from app.services.audit_service import write_audit_log

router = APIRouter(prefix="/invoices", tags=["invoices"])


@router.get("/", response_model=list[InvoiceResponse])
async def list_invoices(
    status: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = InvoiceRepository(db)
    invoices, total = await repo.list(
        organization_id=current_user.organization_id,
        status=status,
        page=page,
        limit=limit,
    )
    return invoices


@router.post("/", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
async def create_invoice(
    data: InvoiceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = InvoiceRepository(db)
    try:
        invoice = await repo.create(current_user.organization_id, data)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)
        )
    return invoice


@router.get("/{invoice_id}", response_model=InvoiceResponse)
async def get_invoice(
    invoice_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = InvoiceRepository(db)
    invoice = await repo.get_by_id(invoice_id, current_user.organization_id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invoice not found",
        )
    return invoice


@router.put("/{invoice_id}/status", response_model=InvoiceResponse)
async def update_invoice_status(
    invoice_id: UUID,
    data: InvoiceStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = InvoiceRepository(db)
    invoice = await repo.get_by_id(invoice_id, current_user.organization_id)
    if not invoice:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invoice not found",
        )
    old_status = invoice.status
    try:
        invoice = await repo.update_status(invoice, data.status)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)
        )
    await write_audit_log(
        db,
        user=current_user,
        action="invoice.status_change",
        resource_type="invoices",
        resource_id=invoice.id,
        old_value={"status": old_status},
        new_value={"status": invoice.status},
    )
    return invoice
