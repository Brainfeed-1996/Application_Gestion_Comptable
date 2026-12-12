"""Endpoints rapports : KPIs dashboard, compte de résultat simplifié, cash-flow.

Calculs directs depuis transactions/factures/comptes de l'organisation.
Le bilan détaillé PCG reste servi par /balance-sheet (existant).
"""

from collections import defaultdict
from datetime import date
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import resolve_org_id, serialize_model
from app.core.security import get_current_user
from app.database import get_session
from app.models.account import Account
from app.models.invoice import Invoice
from app.models.transaction import Transaction, TransactionCategory
from app.models.user import User

router = APIRouter(prefix="/reports", tags=["reports"])


def _month_bounds(d: date):
    start = date(d.year, d.month, 1)
    end = date(d.year + (start.month // 12), (start.month % 12) + 1, 1)
    return start, end


def _add_months(d: date, months: int) -> date:
    month_index = d.month - 1 + months
    return date(d.year + month_index // 12, month_index % 12 + 1, 1)


async def _tx_sums(db: AsyncSession, org_id, start: date, end: date):
    rows = (
        await db.execute(
            select(Transaction.direction, func.coalesce(func.sum(Transaction.amount), 0))
            .where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.status == "posted",
                Transaction.transaction_date >= start,
                Transaction.transaction_date < end,
            )
            .group_by(Transaction.direction)
        )
    ).all()
    sums = {"credit": Decimal("0"), "debit": Decimal("0")}
    for direction, total in rows:
        sums[direction] = Decimal(str(total or 0))
    return sums


@router.get("/dashboard")
async def dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    today = date.today()
    start, end = _month_bounds(today)
    prev_start = _add_months(start, -1)

    balances = (
        await db.execute(
            select(func.coalesce(func.sum(Account.current_balance), 0)).where(
                Account.organization_id == org_id, Account.deleted_at.is_(None)
            )
        )
    ).scalar() or 0
    this_month = await _tx_sums(db, org_id, start, end)
    prev_month = await _tx_sums(db, org_id, prev_start, start)

    open_invoices_q = await db.execute(
        select(func.count(), func.coalesce(func.sum(Invoice.total), 0)).where(
            Invoice.organization_id == org_id,
            Invoice.deleted_at.is_(None),
            Invoice.status.in_(["sent", "partially_paid", "overdue"]),
        )
    )
    open_count, open_total = open_invoices_q.one()
    overdue_count = (
        await db.execute(
            select(func.count()).select_from(Invoice).where(
                Invoice.organization_id == org_id,
                Invoice.deleted_at.is_(None),
                Invoice.status.in_(["sent", "partially_paid", "overdue"]),
                Invoice.due_date < today,
            )
        )
    ).scalar() or 0

    recent = (
        await db.execute(
            select(Transaction)
            .where(Transaction.organization_id == org_id, Transaction.deleted_at.is_(None))
            .order_by(Transaction.transaction_date.desc(), Transaction.created_at.desc())
            .limit(10)
        )
    ).scalars().all()

    cat_rows = (
        await db.execute(
            select(TransactionCategory.name, func.coalesce(func.sum(Transaction.amount), 0))
            .join(TransactionCategory, Transaction.category_id == TransactionCategory.id, isouter=True)
            .where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.direction == "debit",
                Transaction.transaction_date >= start,
                Transaction.transaction_date < end,
            )
            .group_by(TransactionCategory.name)
            .order_by(func.coalesce(func.sum(Transaction.amount), 0).desc())
            .limit(5)
        )
    ).all()

    monthly = []
    for offset in range(11, -1, -1):
        m_start = _add_months(start, -offset)
        m_end = _add_months(m_start, 1)
        sums = await _tx_sums(db, org_id, m_start, m_end)
        monthly.append(
            {
                "period": m_start.strftime("%Y-%m"),
                "income": float(sums["credit"]),
                "expense": float(sums["debit"]),
                "net": float(sums["credit"] - sums["debit"]),
            }
        )

    return {
        "period": start.strftime("%Y-%m"),
        "total_balance": Decimal(str(balances)),
        "income_month": this_month["credit"],
        "expense_month": this_month["debit"],
        "net_month": this_month["credit"] - this_month["debit"],
        "income_prev_month": prev_month["credit"],
        "expense_prev_month": prev_month["debit"],
        "open_invoices_count": int(open_count or 0),
        "open_invoices_total": Decimal(str(open_total or 0)),
        "overdue_invoices_count": int(overdue_count),
        "recent_transactions": [serialize_model(tx) for tx in recent],
        "top_expense_categories": [
            {"category": name or "Sans catégorie", "amount": Decimal(str(total or 0))}
            for name, total in cat_rows
        ],
        "monthly_evolution": monthly,
    }


@router.get("/income-statement")
async def income_statement(
    period: Optional[str] = Query(None, description="AAAA-MM"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    today = date.today()
    if period:
        try:
            start = date.fromisoformat(f"{period}-01")
        except ValueError:
            raise HTTPException(
                status_code=422, detail="Période invalide, format attendu AAAA-MM"
            )
    else:
        start, _ = _month_bounds(today)
    end = _add_months(start, 1)
    sums = await _tx_sums(db, org_id, start, end)
    cat_rows = (
        await db.execute(
            select(Transaction.direction, TransactionCategory.name, func.coalesce(func.sum(Transaction.amount), 0))
            .join(TransactionCategory, Transaction.category_id == TransactionCategory.id, isouter=True)
            .where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.status == "posted",
                Transaction.transaction_date >= start,
                Transaction.transaction_date < end,
            )
            .group_by(Transaction.direction, TransactionCategory.name)
            .order_by(func.coalesce(func.sum(Transaction.amount), 0).desc())
        )
    ).all()
    by_category: dict[str, dict] = defaultdict(lambda: {"credit": Decimal("0"), "debit": Decimal("0")})
    for direction, name, total in cat_rows:
        key = name or "Sans catégorie"
        by_category[key][direction] = Decimal(str(total or 0))
    return {
        "period": start.strftime("%Y-%m"),
        "period_start": start,
        "period_end": end,
        "total_income": sums["credit"],
        "total_expense": sums["debit"],
        "result": sums["credit"] - sums["debit"],
        "by_category": [
            {"category": name, "income": vals["credit"], "expense": vals["debit"]}
            for name, vals in sorted(by_category.items(), key=lambda kv: kv[1]["expense"], reverse=True)
        ],
    }


@router.get("/cashflow")
async def cashflow(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    today = date.today()
    start, _end = _month_bounds(today)
    balances = (
        await db.execute(
            select(func.coalesce(func.sum(Account.current_balance), 0)).where(
                Account.organization_id == org_id, Account.deleted_at.is_(None)
            )
        )
    ).scalar() or 0
    history = []
    for offset in range(5, -1, -1):
        m_start = _add_months(start, -offset)
        sums = await _tx_sums(db, org_id, m_start, _add_months(m_start, 1))
        history.append(
            {
                "period": m_start.strftime("%Y-%m"),
                "inflow": float(sums["credit"]),
                "outflow": float(sums["debit"]),
                "net": float(sums["credit"] - sums["debit"]),
            }
        )
    due = (
        await db.execute(
            select(Invoice)
            .where(
                Invoice.organization_id == org_id,
                Invoice.deleted_at.is_(None),
                Invoice.status.in_(["sent", "partially_paid", "overdue"]),
            )
            .order_by(Invoice.due_date.asc())
        )
    ).scalars().all()
    projected_inflow_30 = sum(
        ((inv.total or Decimal("0")) - (inv.total_paid or Decimal("0")))
        for inv in due
        if inv.due_date and inv.due_date <= today.fromordinal(today.toordinal() + 30)
    )
    return {
        "current_balance": Decimal(str(balances)),
        "history_6m": history,
        "open_invoices_count": len(due),
        "projected_inflow_30d": projected_inflow_30,
        "next_due_invoices": [
            {
                "id": inv.id,
                "number": inv.invoice_number,
                "customer_name": inv.customer_name,
                "due_date": inv.due_date,
                "remaining": (inv.total or Decimal("0")) - (inv.total_paid or Decimal("0")),
            }
            for inv in due[:10]
        ],
    }
