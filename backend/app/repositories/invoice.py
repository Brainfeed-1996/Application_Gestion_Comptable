from datetime import UTC, date, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal
from typing import ClassVar
from uuid import UUID, uuid4

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.invoice import Invoice, InvoiceItem
from app.schemas.invoice import InvoiceCreate, InvoiceUpdate


class InvoiceRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(
        self, invoice_id: UUID, organization_id: UUID | None = None
    ) -> Invoice | None:
        query = select(Invoice).options(selectinload(Invoice.items)).where(Invoice.id == invoice_id)
        if organization_id is not None:
            query = query.where(Invoice.organization_id == organization_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def list(
        self,
        organization_id: UUID,
        status: str | None = None,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[Invoice], int]:
        query = select(Invoice).options(selectinload(Invoice.items)).where(Invoice.organization_id == organization_id)
        if status:
            query = query.where(Invoice.status == status)

        count_result = await self.db.execute(
            query.with_only_columns(func.count(Invoice.id)).order_by(None)
        )
        total = count_result.scalar() or 0

        invoices = await self.db.execute(
            query.order_by(Invoice.created_at.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        return invoices.scalars().all(), total

    async def create(self, organization_id: UUID, data: InvoiceCreate) -> Invoice:
        today = data.issue_date or date.today()
        subtotal = Decimal("0")
        tax_amount = Decimal("0")
        items_data = data.items or []
        invoice = Invoice(
            organization_id=organization_id,
            invoice_number=data.number or f"FACT-{today:%Y%m%d}-{uuid4().hex[:6].upper()}",
            customer_name=data.customer_name or "Client",
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            customer_vat_number=data.customer_vat_number,
            issue_date=today,
            due_date=data.due_date or (today + timedelta(days=30)),
            currency=data.currency,
            status="draft",
            subtotal=Decimal("0"),
            tax_amount=Decimal("0"),
            total=Decimal("0"),
            total_paid=Decimal("0"),
        )
        self.db.add(invoice)
        await self.db.flush()
        discount_amount = Decimal("0")
        for idx, item in enumerate(items_data):
            try:
                desc = item.get("description", "") if isinstance(item, dict) else item.description
                qty = Decimal(str(item.get("quantity", 1) if isinstance(item, dict) else item.quantity))
                price = Decimal(str(item.get("unit_price", item.get("price", 0)) if isinstance(item, dict) else item.unit_price))
                rate = Decimal(str(item.get("tax_rate", item.get("tva", 0)) if isinstance(item, dict) else item.tax_rate))
            except Exception as exc:
                raise ValueError(f"Ligne de facture invalide: {item!r}") from exc
            line_ht = (qty * price).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            line_tax = (line_ht * rate / Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            subtotal += line_ht
            tax_amount += line_tax
            ii = InvoiceItem(invoice_id=invoice.id, sort_order=idx, description=desc, quantity=qty, unit_price=price, tax_rate=rate)
            self.db.add(ii)
        invoice.subtotal = subtotal
        invoice.tax_amount = tax_amount
        invoice.discount_amount = discount_amount
        invoice.total = (subtotal - discount_amount + tax_amount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        await self.db.flush()
        result = await self.db.execute(select(Invoice).options(selectinload(Invoice.items)).where(Invoice.id == invoice.id))
        return result.scalar_one()

    async def update(self, invoice: Invoice, data: InvoiceUpdate) -> Invoice:
        update_data = data.model_dump(exclude_unset=True)
        items = update_data.pop("items", None)
        # support items attribute if passed
        if items is None and hasattr(data, "items") and data.items is not None:
            items = data.items
        for key, value in update_data.items():
            if hasattr(invoice, key):
                setattr(invoice, key, value)
        if items is not None:
            # replace lines
            for old in list(invoice.items):
                await self.db.delete(old)
            await self.db.flush()
            subtotal = Decimal("0")
            tax_amount = Decimal("0")
            for idx, item in enumerate(items):
                desc = item.get("description", "") if isinstance(item, dict) else item.description
                qty = Decimal(str(item.get("quantity", 1) if isinstance(item, dict) else item.quantity))
                price = Decimal(str(item.get("unit_price", item.get("price", 0)) if isinstance(item, dict) else item.unit_price))
                rate = Decimal(str(item.get("tax_rate", item.get("tva", 0)) if isinstance(item, dict) else item.tax_rate))
                line_ht = (qty * price).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                line_tax = (line_ht * rate / Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                subtotal += line_ht
                tax_amount += line_tax
                self.db.add(InvoiceItem(invoice_id=invoice.id, sort_order=idx, description=desc, quantity=qty, unit_price=price, tax_rate=rate))
            invoice.subtotal = subtotal
            invoice.tax_amount = tax_amount
            discount = Decimal(invoice.discount_amount or 0)
            invoice.total = (subtotal - discount + tax_amount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        await self.db.flush()
        result = await self.db.execute(select(Invoice).options(selectinload(Invoice.items)).where(Invoice.id == invoice.id))
        return result.scalar_one()

    ALLOWED_TRANSITIONS: ClassVar[dict[str, set[str]]] = {
        "draft": {"sent", "cancelled"},
        "sent": {"partially_paid", "paid", "overdue", "cancelled"},
        "partially_paid": {"paid", "cancelled"},
        "overdue": {"partially_paid", "paid", "cancelled"},
        "paid": {"refunded"},
        "cancelled": set(),
        "refunded": set(),
    }

    async def update_status(self, invoice: Invoice, status: str) -> Invoice:
        if status != invoice.status:
            allowed = self.ALLOWED_TRANSITIONS.get(invoice.status, set())
            if status not in allowed:
                raise ValueError(
                    f"Transition de statut invalide: {invoice.status} -> {status}"
                )
            total = Decimal(invoice.total)
            total_paid = Decimal(invoice.total_paid or 0)
            if status == "paid" and total_paid < total:
                raise ValueError("Facture non soldée: paiement complet requis pour le statut paid")
            if status == "partially_paid" and not (Decimal("0") < total_paid < total):
                raise ValueError("Statut partially_paid incohérent avec total_paid")
            invoice.status = status
            if status == "paid" and invoice.paid_at is None:
                invoice.paid_at = datetime.now(UTC)
        await self.db.flush()
        return invoice
