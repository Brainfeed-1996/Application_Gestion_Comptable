from datetime import UTC, datetime
from decimal import Decimal
from typing import ClassVar
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.invoice import Invoice
from app.models.payment import Payment
from app.schemas.payment import PaymentCreate, PaymentUpdate


class PaymentRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(
        self, payment_id: UUID, organization_id: UUID | None = None
    ) -> Payment | None:
        query = select(Payment).where(Payment.id == payment_id)
        if organization_id is not None:
            query = query.where(Payment.organization_id == organization_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def list(
        self,
        organization_id: UUID,
        invoice_id: UUID | None = None,
        status: str | None = None,
        payment_type: str | None = None,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[Payment], int]:
        query = select(Payment).where(Payment.organization_id == organization_id)
        if invoice_id:
            query = query.where(Payment.invoice_id == invoice_id)
        if status:
            query = query.where(Payment.status == status)
        if payment_type:
            query = query.where(Payment.payment_type == payment_type)

        count_result = await self.db.execute(
            query.with_only_columns(func.count(Payment.id)).order_by(None)
        )
        total = count_result.scalar() or 0

        payments = await self.db.execute(
            query.order_by(Payment.created_at.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        return payments.scalars().all(), total

    async def create(self, organization_id: UUID, data: PaymentCreate) -> Payment:
        payment = Payment(
            organization_id=organization_id,
            invoice_id=data.invoice_id,
            payment_method_id=data.payment_method_id,
            amount=data.amount,
            currency=data.currency,
            payment_type=data.payment_type,
            status=data.status,
            external_id=data.reference,
            metadata_=data.metadata_ or {},
        )
        self.db.add(payment)
        await self.db.flush()
        if data.status == "completed" and data.invoice_id:
            await self._apply_to_invoice(organization_id, data.invoice_id, data.amount)
        return payment

    ALLOWED_TRANSITIONS: ClassVar[dict[str, set[str]]] = {
        "pending": {"processing", "completed", "failed"},
        "processing": {"completed", "failed"},
        "completed": set(),
        "failed": set(),
    }

    async def update_status(self, payment: Payment, status: str) -> Payment:
        allowed = self.ALLOWED_TRANSITIONS.get(payment.status, set())
        if status not in allowed:
            raise ValueError(
                f"Transition de statut invalide: {payment.status} -> {status}"
            )
        if status == "completed" and payment.invoice_id:
            await self._apply_to_invoice(
                payment.organization_id, payment.invoice_id, payment.amount
            )
        payment.status = status
        await self.db.flush()
        return payment

    async def update(self, payment: Payment, data: PaymentUpdate) -> Payment:
        """Met à jour référence et métadonnées (seuls champs de PaymentUpdate)."""
        if "reference" in data.model_fields_set:
            payment.external_id = data.reference
        if data.metadata_ is not None:
            payment.metadata_ = data.metadata_
        await self.db.flush()
        return payment

    async def delete(self, payment: Payment) -> None:
        """Supprime le paiement ; s'il était complété, défait son application
        à la facture (total_paid et statut recalculés)."""
        if payment.status == "completed" and payment.invoice_id:
            await self._unapply_from_invoice(
                payment.organization_id, payment.invoice_id, payment.amount
            )
        await self.db.delete(payment)
        await self.db.flush()

    async def _unapply_from_invoice(
        self, organization_id: UUID, invoice_id: UUID, amount: Decimal
    ) -> None:
        result = await self.db.execute(
            select(Invoice).where(
                Invoice.id == invoice_id,
                Invoice.organization_id == organization_id,
            )
        )
        invoice = result.scalar_one_or_none()
        if invoice is None:
            return
        total = Decimal(invoice.total)
        total_paid = Decimal(invoice.total_paid or 0)
        applied = Decimal(str(amount))
        invoice.total_paid = max(Decimal("0"), total_paid - applied)
        if invoice.status in {"paid", "partially_paid"}:
            if invoice.total_paid >= total:
                invoice.status = "paid"
            elif invoice.total_paid > 0:
                invoice.status = "partially_paid"
                invoice.paid_at = None
            else:
                invoice.status = "sent"
                invoice.paid_at = None
        await self.db.flush()

    async def _apply_to_invoice(
        self, organization_id: UUID, invoice_id: UUID, amount: Decimal
    ) -> None:
        result = await self.db.execute(
            select(Invoice).where(
                Invoice.id == invoice_id,
                Invoice.organization_id == organization_id,
            )
        )
        invoice = result.scalar_one_or_none()
        if invoice is None:
            raise ValueError("Facture introuvable pour ce paiement")
        total = Decimal(invoice.total)
        total_paid = Decimal(invoice.total_paid or 0)
        applied = Decimal(str(amount))
        if applied > total - total_paid:
            raise ValueError("Montant du paiement supérieur au reste dû de la facture")
        invoice.total_paid = total_paid + applied
        if invoice.total_paid >= total:
            invoice.status = "paid"
            if invoice.paid_at is None:
                invoice.paid_at = datetime.now(UTC)
        elif invoice.total_paid > 0:
            invoice.status = "partially_paid"
        await self.db.flush()
