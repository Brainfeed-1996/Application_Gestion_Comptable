from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import Date, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.database import get_session
from app.models.client import Client
from app.models.invoice import Invoice
from app.models.user import User
from app.schemas.client import ClientCreate, ClientResponse, ClientUpdate

router = APIRouter(prefix="/clients", tags=["clients"])


@router.get("/", response_model=list[ClientResponse])
async def list_clients(
    is_active: bool | None = Query(None),
    is_supplier: bool | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=1000),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    query = select(Client).where(Client.organization_id == current_user.organization_id)
    if is_active is not None:
        query = query.where(Client.is_active == is_active)
    if is_supplier is not None:
        query = query.where(Client.is_supplier == is_supplier)
    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    clients = result.scalars().all()
    return clients


@router.post("/", response_model=ClientResponse, status_code=status.HTTP_201_CREATED)
async def create_client(
    data: ClientCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    client = Client(organization_id=current_user.organization_id, **data.model_dump())
    db.add(client)
    await db.flush()
    await db.refresh(client)
    return client


@router.get("/{client_id}", response_model=ClientResponse)
async def get_client(
    client_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        select(Client).where(Client.id == client_id, Client.organization_id == current_user.organization_id)
    )
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    return client


@router.put("/{client_id}", response_model=ClientResponse)
async def update_client(
    client_id: UUID,
    data: ClientUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        select(Client).where(Client.id == client_id, Client.organization_id == current_user.organization_id)
    )
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(client, field, value)
    await db.flush()
    await db.refresh(client)
    return client


@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_client(
    client_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    result = await db.execute(
        select(Client).where(Client.id == client_id, Client.organization_id == current_user.organization_id)
    )
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    await db.delete(client)
    await db.flush()


@router.get("/{client_id}/stats")
async def get_client_stats(
    client_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    """Return aggregated invoice stats for a client.

    Limitation: invoices are matched by organization scope + customer_name
    equals client.name (case-insensitive, trimmed). There is no client_id FK
    on invoices yet, so renaming a client or invoice customer_name breaks the
    link.
    """
    result = await db.execute(
        select(Client).where(Client.id == client_id, Client.organization_id == current_user.organization_id)
    )
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")

    today = date.today()
    overdue_statuses = ("sent", "partially_paid", "overdue")
    name_match = func.lower(func.trim(Invoice.customer_name)) == func.lower(func.trim(client.name))

    row = (
        await db.execute(
            select(
                func.count(Invoice.id).filter(Invoice.status != "cancelled").label("invoices_count"),
                func.coalesce(func.sum(Invoice.subtotal).filter(Invoice.status != "cancelled"), 0).label("total_ht"),
                func.coalesce(func.sum(Invoice.total).filter(Invoice.status != "cancelled"), 0).label("total_ttc"),
                func.coalesce(func.sum(Invoice.total_paid).filter(Invoice.status != "cancelled"), 0).label("paid_amount"),
                func.coalesce(
                    func.sum(Invoice.total - func.coalesce(Invoice.total_paid, 0)).filter(Invoice.status != "cancelled"),
                    0,
                ).label("outstanding_amount"),
                func.count(Invoice.id)
                .filter(
                    (Invoice.status != "cancelled")
                    & (Invoice.due_date < today)
                    & (Invoice.status.in_(overdue_statuses))
                )
                .label("overdue_count"),
                func.coalesce(
                    func.sum(Invoice.total - func.coalesce(Invoice.total_paid, 0)).filter(
                        (Invoice.status != "cancelled")
                        & (Invoice.due_date < today)
                        & (Invoice.status.in_(overdue_statuses))
                    ),
                    0,
                ).label("overdue_amount"),
                func.avg(func.cast(Invoice.paid_at, Date) - Invoice.issue_date)
                .filter(Invoice.status != "cancelled", Invoice.paid_at.isnot(None))
                .label("average_payment_days"),
                func.max(Invoice.issue_date).filter(Invoice.status != "cancelled").label("last_invoice_date"),
            ).where(
                Invoice.organization_id == current_user.organization_id,
                name_match,
            )
        )
    ).one()

    avg = row.average_payment_days
    last = row.last_invoice_date
    return {
        "client_id": str(client.id),
        "client_name": client.name,
        "invoices_count": int(row.invoices_count or 0),
        "total_ht": float(row.total_ht or 0),
        "total_ttc": float(row.total_ttc or 0),
        "paid_amount": float(row.paid_amount or 0),
        "outstanding_amount": float(row.outstanding_amount or 0),
        "overdue_count": int(row.overdue_count or 0),
        "overdue_amount": float(row.overdue_amount or 0),
        "average_payment_days": float(avg) if avg is not None else None,
        "last_invoice_date": last.isoformat() if last is not None else None,
    }
