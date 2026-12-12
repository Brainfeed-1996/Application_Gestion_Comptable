from datetime import UTC, date, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal
from typing import ClassVar
from uuid import UUID, uuid4

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.invoice import Invoice
from app.schemas.invoice import InvoiceCreate, InvoiceUpdate


class InvoiceRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(
        self, invoice_id: UUID, organization_id: UUID | None = None
    ) -> Invoice | None:
        query = select(Invoice).where(Invoice.id == invoice_id)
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
        query = select(Invoice).where(Invoice.organization_id == organization_id)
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
        for item in data.items or []:
            try:
                qty = Decimal(str(item.get("quantity", 1)))
                price = Decimal(str(item.get("unit_price", item.get("price", 0))))
                rate = Decimal(str(item.get("tax_rate", item.get("tva", 20))))
                discount = Decimal(str(item.get("discount_percent", 0)))
            except Exception as exc:
                raise ValueError(f"Ligne de facture invalide: {item!r}") from exc
            line_ht = (qty * price * (Decimal("1") - discount / Decimal("100"))).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            line_tax = (line_ht * rate / Decimal("100")).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            subtotal += line_ht
            tax_amount += line_tax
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
            subtotal=subtotal,
            tax_amount=tax_amount,
            total=subtotal + tax_amount,
            total_paid=Decimal("0"),
        )
        self.db.add(invoice)
        await self.db.flush()
        return invoice

    async def update(self, invoice: Invoice, data: InvoiceUpdate) -> Invoice:
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if hasattr(invoice, key):
                setattr(invoice, key, value)
        await self.db.flush()
        return invoice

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
