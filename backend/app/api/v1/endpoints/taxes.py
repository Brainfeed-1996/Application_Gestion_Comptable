"""Endpoints taxes (taux TVA configurables + rapport de déclaration)."""

from datetime import date, datetime, timezone
from decimal import Decimal, InvalidOperation
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import resolve_org_id, serialize_model
from app.core.security import get_current_user
from app.database import get_session
from app.models.invoice import Invoice
from app.models.tax import Tax
from app.models.transaction import Transaction
from app.models.user import User

router = APIRouter(prefix="/taxes", tags=["taxes"])

DEFAULT_VAT_RATES = [
    ("FR20", "TVA 20 %", Decimal("20")),
    ("FR10", "TVA 10 %", Decimal("10")),
    ("FR55", "TVA 5,5 %", Decimal("5.5")),
    ("FR21", "TVA 2,1 %", Decimal("2.1")),
    ("FR0", "Exonéré", Decimal("0")),
]


def tax_dict(tax: Tax) -> dict:
    data = serialize_model(tax)
    data["tax_type"] = tax.type  # alias schéma historique
    data["type"] = tax.type
    return data


def _dec(value, default=Decimal("0")) -> Decimal:
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        return default


async def _ensure_defaults(db: AsyncSession, org_id) -> None:
    existing = (
        await db.execute(select(func.count()).select_from(Tax).where(Tax.organization_id == org_id))
    ).scalar() or 0
    if existing:
        return
    for code, name, rate in DEFAULT_VAT_RATES:
        db.add(
            Tax(
                organization_id=org_id,
                code=code,
                name=name,
                rate=rate,
                type="vat",
                country="FR",
                is_default=(code == "FR20"),
                is_active=True,
            )
        )
    await db.flush()


@router.get("/")
async def list_taxes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    await _ensure_defaults(db, org_id)
    result = await db.execute(
        select(Tax).where(Tax.organization_id == org_id).order_by(Tax.rate.desc())
    )
    return [tax_dict(t) for t in result.scalars().all()]


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_tax(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    rate = _dec(payload.get("rate", 20), Decimal("20"))
    tax = Tax(
        organization_id=org_id,
        code=str(payload.get("code") or f"TX{int(rate)}"),
        name=str(payload.get("name") or f"TVA {rate} %"),
        rate=rate,
        type=str(payload.get("type") or payload.get("tax_type") or "vat"),
        country=(str(payload["country"]).upper()[:2] if payload.get("country") else "FR"),
        is_default=bool(payload.get("is_default", False)),
        is_active=bool(payload.get("is_active", True)),
    )
    db.add(tax)
    await db.flush()
    return tax_dict(tax)


@router.get("/report")
async def vat_report(
    period: Optional[str] = Query(None, description="AAAA-MM"),
    date_from: Optional[date] = Query(None),
    date_to: Optional[date] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    today = date.today()
    if period:
        try:
            start = date.fromisoformat(f"{period}-01")
        except ValueError:
            raise HTTPException(status_code=422, detail="periode au format AAAA-MM requis")
        end = date(start.year + (start.month // 12), (start.month % 12) + 1, 1)
    else:
        start = date_from or date(today.year, today.month, 1)
        end = date_to or date(start.year + (start.month // 12), (start.month % 12) + 1, 1)
    invoices = (
        await db.execute(
            select(Invoice).where(
                Invoice.organization_id == org_id,
                Invoice.deleted_at.is_(None),
                Invoice.issue_date >= start,
                Invoice.issue_date < end,
                Invoice.status != "cancelled",
            )
        )
    ).scalars().all()
    collected = sum((inv.tax_amount or Decimal("0")) for inv in invoices)
    debit_tx = (
        await db.execute(
            select(Transaction).where(
                Transaction.organization_id == org_id,
                Transaction.deleted_at.is_(None),
                Transaction.direction == "debit",
                Transaction.transaction_date >= start,
                Transaction.transaction_date < end,
            )
        )
    ).scalars().all()
    # TVA déductible estimée : contenu TVA au taux normal (20 %) des dépenses TTC.
    deductible = sum((tx.amount or Decimal("0")) * Decimal("20") / Decimal("120") for tx in debit_tx)
    by_rate: dict[str, Decimal] = {}
    for inv in invoices:
        implied_rate = Decimal("20")
        if inv.subtotal and inv.subtotal != 0 and inv.tax_amount:
            implied_rate = (inv.tax_amount / inv.subtotal * Decimal("100")).quantize(Decimal("0.1"))
        key = f"TVA {implied_rate} %"
        by_rate[key] = by_rate.get(key, Decimal("0")) + (inv.tax_amount or Decimal("0"))
    return {
        "period_start": start,
        "period_end": end,
        "tax_collected": collected,
        "tax_deductible": deductible,
        "tax_due": collected - deductible,
        "vat_collected": collected,
        "vat_deductible": deductible,
        "vat_due": collected - deductible,
        "invoices_count": len(invoices),
        "items": [
            {"category": label, "collected": amount, "deductible": Decimal("0")}
            for label, amount in sorted(by_rate.items())
        ],
        "note": "Déclaration estimée : TVA collectée = tax_amount des factures du mois ; déductible estimée au taux normal sur les dépenses.",
    }


@router.get("/{tax_id}")
async def get_tax(
    tax_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(select(Tax).where(Tax.id == tax_id, Tax.organization_id == org_id))
    tax = result.scalar_one_or_none()
    if not tax:
        raise HTTPException(status_code=404, detail="Tax not found")
    return tax_dict(tax)


@router.put("/{tax_id}")
@router.patch("/{tax_id}")
async def update_tax(
    tax_id: UUID,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(select(Tax).where(Tax.id == tax_id, Tax.organization_id == org_id))
    tax = result.scalar_one_or_none()
    if not tax:
        raise HTTPException(status_code=404, detail="Tax not found")
    if payload.get("name") is not None:
        tax.name = payload["name"]
    if payload.get("code") is not None:
        tax.code = payload["code"]
    if payload.get("rate") is not None:
        tax.rate = _dec(payload["rate"], tax.rate)
    tax_type = payload.get("type") or payload.get("tax_type")
    if tax_type is not None:
        tax.type = tax_type
    if payload.get("country") is not None:
        tax.country = str(payload["country"]).upper()[:2]
    for key in ("is_default", "is_active"):
        if key in payload:
            setattr(tax, key, bool(payload[key]))
    tax.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return tax_dict(tax)


@router.delete("/{tax_id}")
async def delete_tax(
    tax_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    result = await db.execute(select(Tax).where(Tax.id == tax_id, Tax.organization_id == org_id))
    tax = result.scalar_one_or_none()
    if not tax:
        raise HTTPException(status_code=404, detail="Tax not found")
    tax.is_active = False
    tax.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return tax_dict(tax)
