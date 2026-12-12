"""Endpoints devis (quotes) avec lignes, totaux HT/TVA/TTC et conversion facture."""

from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from typing import Optional
from uuid import UUID, uuid4

from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.v1.deps import resolve_org_id, serialize_model, to_uuid
from app.core.security import get_current_user
from app.database import get_session
from app.models.invoice import Invoice
from app.models.quote import Quote, QuoteItem
from app.models.user import User

router = APIRouter(prefix="/quotes", tags=["quotes"])


def _dec(value, default=Decimal("0")) -> Decimal:
    try:
        return Decimal(str(value))
    except (InvalidOperation, TypeError, ValueError):
        return default


def _parse_date(value, default: date) -> date:
    if value is None:
        return default
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00")).date()
    except ValueError:
        return default


def _lines(payload: dict) -> list[dict]:
    return payload.get("lines") or payload.get("items") or []


async def _compute_totals(lines: list[dict]):
    subtotal = Decimal("0")
    tax_amount = Decimal("0")
    parsed = []
    for index, line in enumerate(lines, start=1):
        if not isinstance(line, dict):
            continue
        qty = _dec(line.get("quantity", 1), Decimal("1"))
        price = _dec(line.get("unit_price", line.get("price", 0)))
        rate = _dec(line.get("tax_rate", line.get("vat_rate", line.get("tva", 20))), Decimal("20"))
        discount = _dec(line.get("discount_percent", line.get("discount", 0)))
        line_ht = qty * price * (Decimal("1") - discount / Decimal("100"))
        subtotal += line_ht
        tax_amount += line_ht * rate / Decimal("100")
        parsed.append((index, line, qty, price, rate, discount))
    return subtotal, tax_amount, parsed


async def _unique_quote_number(db: AsyncSession, org_id, prefix: str = "DEV") -> str:
    today = date.today()
    base = f"{prefix}-{today:%Y%m%d}"
    count = (
        await db.execute(
            select(func.count()).select_from(Quote).where(
                Quote.organization_id == org_id, Quote.quote_number.like(f"{base}%")
            )
        )
    ).scalar() or 0
    return f"{base}-{int(count) + 1:03d}"


def quote_dict(quote: Quote) -> dict:
    data = serialize_model(quote)
    items = []
    for item in quote.items or []:
        item_data = serialize_model(item)
        item_data["price"] = item.unit_price
        items.append(item_data)
    data["lines"] = items
    data["items"] = items
    data["number"] = quote.quote_number
    return data


async def _load_quote(db: AsyncSession, quote_id: UUID, org_id) -> Optional[Quote]:
    result = await db.execute(
        select(Quote)
        .options(selectinload(Quote.items))
        .where(Quote.id == quote_id, Quote.organization_id == org_id, Quote.deleted_at.is_(None))
    )
    return result.scalar_one_or_none()


@router.get("/")
async def list_quotes(
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    query = (
        select(Quote)
        .options(selectinload(Quote.items))
        .where(Quote.organization_id == org_id, Quote.deleted_at.is_(None))
    )
    if status_filter:
        query = query.where(Quote.status == status_filter)
    if search:
        like = f"%{search}%"
        query = query.where(
            or_(Quote.customer_name.ilike(like), Quote.quote_number.ilike(like))
        )
    query = query.order_by(Quote.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    return [quote_dict(q) for q in result.scalars().all()]


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_quote(
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    issue = _parse_date(payload.get("issue_date") or payload.get("date"), date.today())
    valid_until = _parse_date(payload.get("valid_until") or payload.get("expiry_date"), issue + timedelta(days=30))
    lines = _lines(payload)
    subtotal, tax_amount, parsed = await _compute_totals(lines)
    discount_amount = _dec(payload.get("discount_amount", 0))
    quote = Quote(
        organization_id=org_id,
        quote_number=str(payload.get("quote_number") or payload.get("number") or await _unique_quote_number(db, org_id)),
        status=str(payload.get("status") or "draft"),
        customer_name=str(payload.get("customer_name") or payload.get("client_name") or payload.get("name") or "Client"),
        customer_email=payload.get("customer_email") or payload.get("email"),
        customer_address=payload.get("customer_address") or payload.get("address"),
        customer_vat_number=payload.get("customer_vat_number") or payload.get("vat_number"),
        issue_date=issue,
        valid_until=valid_until,
        subtotal=subtotal,
        discount_amount=discount_amount,
        tax_amount=tax_amount,
        total=subtotal - discount_amount + tax_amount,
        currency=str(payload.get("currency") or "EUR").upper()[:3],
        notes=payload.get("notes"),
        terms=payload.get("terms"),
        created_by=current_user.id,
    )
    db.add(quote)
    await db.flush()
    for index, line, qty, price, rate, discount in parsed:
        db.add(
            QuoteItem(
                quote_id=quote.id,
                line_number=index,
                description=str(line.get("description") or line.get("name") or "Prestation"),
                quantity=qty,
                unit_price=price,
                discount_percent=discount,
                tax_rate=rate,
                account_id=to_uuid(line.get("account_id")),
            )
        )
    await db.flush()
    loaded = await _load_quote(db, quote.id, org_id)
    return quote_dict(loaded or quote)


@router.get("/{quote_id}")
async def get_quote(
    quote_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    quote = await _load_quote(db, quote_id, org_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")
    return quote_dict(quote)


@router.put("/{quote_id}")
@router.patch("/{quote_id}")
async def update_quote(
    quote_id: UUID,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    quote = await _load_quote(db, quote_id, org_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")
    for key, src in (
        ("customer_name", "customer_name"), ("customer_email", "customer_email"),
        ("customer_address", "customer_address"), ("customer_vat_number", "customer_vat_number"),
        ("status", "status"), ("notes", "notes"), ("terms", "terms"),
    ):
        if payload.get(src) is not None:
            setattr(quote, key, payload[src])
    if payload.get("client_name"):
        quote.customer_name = payload["client_name"]
    if payload.get("issue_date"):
        quote.issue_date = _parse_date(payload["issue_date"], quote.issue_date)
    if payload.get("valid_until"):
        quote.valid_until = _parse_date(payload["valid_until"], quote.valid_until)
    if payload.get("currency"):
        quote.currency = str(payload["currency"]).upper()[:3]
    lines = _lines(payload)
    if lines:
        for item in list(quote.items or []):
            await db.delete(item)
        await db.flush()
        subtotal, tax_amount, parsed = await _compute_totals(lines)
        for index, line, qty, price, rate, discount in parsed:
            db.add(
                QuoteItem(
                    quote_id=quote.id,
                    line_number=index,
                    description=str(line.get("description") or line.get("name") or "Prestation"),
                    quantity=qty,
                    unit_price=price,
                    discount_percent=discount,
                    tax_rate=rate,
                    account_id=to_uuid(line.get("account_id")),
                )
            )
        quote.subtotal = subtotal
        quote.tax_amount = tax_amount
        quote.total = subtotal - (quote.discount_amount or Decimal("0")) + tax_amount
    quote.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return quote_dict(quote)


@router.delete("/{quote_id}")
async def delete_quote(
    quote_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    quote = await _load_quote(db, quote_id, org_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")
    quote.deleted_at = datetime.now(timezone.utc)
    quote.updated_at = datetime.now(timezone.utc)
    await db.flush()
    return quote_dict(quote)


@router.post("/{quote_id}/convert", status_code=status.HTTP_201_CREATED)
async def convert_quote(
    quote_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    org_id = await resolve_org_id(db, current_user)
    quote = await _load_quote(db, quote_id, org_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")
    if quote.converted_to_invoice_id:
        existing = await db.get(Invoice, quote.converted_to_invoice_id)
        if existing:
            return serialize_model(existing)
    if quote.status != "accepted":
        raise HTTPException(
            status_code=422,
            detail=f"Devis non convertible en l'état: statut '{quote.status}' (acceptation requise)",
        )
    if quote.valid_until and quote.valid_until < date.today():
        raise HTTPException(status_code=422, detail="Devis expiré: validité dépassée")
    today = date.today()
    invoice_number = f"FACT-{today:%Y%m%d}-{uuid4().hex[:6].upper()}"
    invoice = Invoice(
        organization_id=org_id,
        invoice_number=invoice_number,
        customer_name=quote.customer_name,
        customer_email=quote.customer_email,
        customer_address=quote.customer_address,
        customer_vat_number=quote.customer_vat_number,
        issue_date=today,
        due_date=today + timedelta(days=30),
        status="draft",
        subtotal=quote.subtotal,
        discount_amount=quote.discount_amount,
        tax_amount=quote.tax_amount,
        total=quote.total,
        total_paid=Decimal("0"),
        currency=quote.currency,
        notes=quote.notes,
        terms=quote.terms,
        created_by=current_user.id,
        updated_by=current_user.id,
    )
    db.add(invoice)
    await db.flush()
    quote.converted_to_invoice_id = invoice.id
    quote.status = "accepted"
    quote.updated_at = datetime.now(timezone.utc)
    await db.flush()
    data = serialize_model(invoice)
    data["number"] = invoice.invoice_number
    return data
