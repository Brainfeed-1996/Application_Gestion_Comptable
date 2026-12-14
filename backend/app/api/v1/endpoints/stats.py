"""Endpoints statistiques : vue d'ensemble, transactions par catégorie/mois, factures par statut.

Agrégations directes depuis Transaction / Invoice / TransactionCategory de l'organisation.
"""

from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, ConfigDict
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import resolve_org_id
from app.core.security import get_current_user
from app.database import get_session
from app.models.invoice import Invoice
from app.models.transaction import Transaction, TransactionCategory
from app.models.user import User

router = APIRouter(prefix="/stats", tags=["stats"])


class StatsOverview(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_income: float
    total_expense: float
    balance: float
    transactions_count: int
    invoices_count: int
    invoices_paid_count: int
    invoices_unpaid_amount: float
    clients_count: int


class TransactionByCategoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    category: str
    type: str
    total: float
    count: int


class TransactionByMonthItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    month: str
    income: float
    expense: float
    net: float


class InvoiceByStatusItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: str
    count: int
    amount: float


def _add_months(d: date, months: int) -> date:
    month_index = d.month - 1 + months
    return date(d.year + month_index // 12, month_index % 12 + 1, 1)


@router.get("/overview", response_model=StatsOverview)
async def overview(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)

    tx_sums = (
        await db.execute(
            select(Transaction.direction, func.coalesce(func.sum(Transaction.amount), 0))
            .where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.status == "posted",
            )
            .group_by(Transaction.direction)
        )
    ).all()

    total_income = Decimal("0")
    total_expense = Decimal("0")
    for direction, total in tx_sums:
        if direction == "credit":
            total_income = Decimal(str(total or 0))
        elif direction == "debit":
            total_expense = Decimal(str(total or 0))

    transactions_count = (
        await db.execute(
            select(func.count()).select_from(Transaction).where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
            )
        )
    ).scalar() or 0

    invoice_stats = (
        await db.execute(
            select(
                func.count(),
                func.coalesce(func.sum(Invoice.total), 0),
                func.count().filter(Invoice.status == "paid"),
                func.coalesce(
                    func.sum(
                        Invoice.total - func.coalesce(Invoice.total_paid, 0)
                    ).filter(Invoice.status != "cancelled"),
                    0,
                ),
            ).where(
                Invoice.organization_id == org_id,
                Invoice.deleted_at.is_(None),
            )
        )
    ).one()

    invoices_count = int(invoice_stats[0] or 0)
    invoices_paid_count = int(invoice_stats[2] or 0)
    unpaid_raw = invoice_stats[3]
    if unpaid_raw is None:
        invoices_unpaid_amount = 0.0
    elif isinstance(unpaid_raw, Decimal):
        invoices_unpaid_amount = float(unpaid_raw)
    else:
        invoices_unpaid_amount = float(Decimal(str(unpaid_raw)))

    clients_count = (
        await db.execute(
            select(func.count(func.distinct(Invoice.customer_name))).where(
                Invoice.organization_id == org_id,
                Invoice.deleted_at.is_(None),
            )
        )
    ).scalar() or 0

    return StatsOverview(
        total_income=float(total_income),
        total_expense=float(total_expense),
        balance=float(total_income - total_expense),
        transactions_count=transactions_count,
        invoices_count=invoices_count,
        invoices_paid_count=invoices_paid_count,
        invoices_unpaid_amount=invoices_unpaid_amount,
        clients_count=clients_count,
    )


@router.get("/transactions-by-category", response_model=list[TransactionByCategoryItem])
async def transactions_by_category(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)

    rows = (
        await db.execute(
            select(
                TransactionCategory.name,
                TransactionCategory.type,
                func.coalesce(func.sum(Transaction.amount), 0),
                func.count(Transaction.id),
            )
            .join(TransactionCategory, Transaction.category_id == TransactionCategory.id, isouter=True)
            .where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.status == "posted",
            )
            .group_by(TransactionCategory.name, TransactionCategory.type)
            .order_by(func.coalesce(func.sum(Transaction.amount), 0).desc())
        )
    ).all()

    result = []
    for name, cat_type, total, count in rows:
        category_name = name or "Sans catégorie"
        result.append(
            TransactionByCategoryItem(
                category=category_name,
                type=cat_type or "expense",
                total=float(Decimal(str(total or 0))),
                count=int(count or 0),
            )
        )
    return result


@router.get("/transactions-by-month", response_model=list[TransactionByMonthItem])
async def transactions_by_month(
    months: int = Query(12, ge=1, le=24, description="Nombre de mois à inclure (1-24)"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)

    months = max(1, min(24, months))

    today = date.today()
    current_month_start = date(today.year, today.month, 1)

    monthly_sums = {}
    for offset in range(months - 1, -1, -1):
        m_start = _add_months(current_month_start, -offset)
        _add_months(m_start, 1)
        monthly_sums[m_start.strftime("%Y-%m")] = {"income": Decimal("0"), "expense": Decimal("0")}

    rows = (
        await db.execute(
            select(
                Transaction.direction,
                func.coalesce(func.sum(Transaction.amount), 0),
                func.date_trunc("month", Transaction.transaction_date).label("month_start"),
            )
            .where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.status == "posted",
                Transaction.transaction_date >= _add_months(current_month_start, -(months - 1)),
                Transaction.transaction_date < _add_months(current_month_start, 1),
            )
            .group_by(Transaction.direction, func.date_trunc("month", Transaction.transaction_date))
        )
    ).all()

    for direction, total, month_start in rows:
        key = month_start.strftime("%Y-%m")
        if key in monthly_sums:
            value = Decimal(str(total or 0))
            if direction == "credit":
                monthly_sums[key]["income"] += value
            elif direction == "debit":
                monthly_sums[key]["expense"] += value

    result = []
    for month_key in sorted(monthly_sums.keys()):
        sums = monthly_sums[month_key]
        result.append(
            TransactionByMonthItem(
                month=month_key,
                income=float(sums["income"]),
                expense=float(sums["expense"]),
                net=float(sums["income"] - sums["expense"]),
            )
        )
    return result


@router.get("/invoices-by-status", response_model=list[InvoiceByStatusItem])
async def invoices_by_status(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)

    rows = (
        await db.execute(
            select(
                Invoice.status,
                func.count(Invoice.id),
                func.coalesce(func.sum(Invoice.total), 0),
            )
            .where(
                Invoice.organization_id == org_id,
                Invoice.deleted_at.is_(None),
            )
            .group_by(Invoice.status)
        )
    ).all()

    result = []
    for status, count, total in rows:
        result.append(
            InvoiceByStatusItem(
                status=status,
                count=int(count or 0),
                amount=float(Decimal(str(total or 0))),
            )
        )
    return result
