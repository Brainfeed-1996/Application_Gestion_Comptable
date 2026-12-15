from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from app.api.v1.endpoints import payments as payments_endpoint
from app.api.v1.endpoints.payments import (
    delete_payment,
    update_payment,
    update_payment_status,
)
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.schemas.payment import PaymentStatusUpdate, PaymentUpdate


def _result(value):
    result = MagicMock()
    result.scalar_one_or_none.return_value = value
    return result


def _db(*results):
    db = AsyncMock()
    db.execute = AsyncMock(side_effect=list(results))
    db.flush = AsyncMock()
    db.add = MagicMock()
    return db


def _user(organization_id):
    return SimpleNamespace(id=uuid4(), organization_id=organization_id)


def _payment(organization_id, invoice_id, status="pending", amount="100"):
    return Payment(
        id=uuid4(),
        organization_id=organization_id,
        invoice_id=invoice_id,
        payment_method_id=uuid4(),
        amount=Decimal(amount),
        currency="EUR",
        payment_type="invoice",
        status=status,
    )


def _invoice(organization_id, total="100", total_paid="0", status="sent"):
    return Invoice(
        id=uuid4(),
        organization_id=organization_id,
        invoice_number="FACT-TEST-1",
        customer_name="Client",
        issue_date=date(2026, 1, 1),
        due_date=date(2026, 1, 31),
        status=status,
        total=Decimal(total),
        total_paid=Decimal(total_paid),
        paid_at=None,
    )


@pytest.fixture
def audit_mock(monkeypatch):
    mock = AsyncMock()
    monkeypatch.setattr(payments_endpoint, "write_audit_log", mock)
    return mock


async def test_pending_to_completed_applies_to_invoice_and_audits(audit_mock):
    org_id = uuid4()
    invoice = _invoice(org_id)
    payment = _payment(org_id, invoice.id)
    db = _db(_result(payment), _result(invoice))

    result = await update_payment_status(
        payment.id,
        PaymentStatusUpdate(status="completed"),
        current_user=_user(org_id),
        db=db,
    )

    assert result.status == "completed"
    assert invoice.total_paid == Decimal("100")
    assert invoice.status == "paid"
    assert invoice.paid_at is not None
    audit_mock.assert_awaited_once()
    kwargs = audit_mock.await_args.kwargs
    assert kwargs["action"] == "payment.complete"
    assert kwargs["resource_id"] == payment.id
    assert kwargs["old_value"] == {"status": "pending"}
    assert kwargs["new_value"]["status"] == "completed"


async def test_processing_to_completed_partial_payment(audit_mock):
    org_id = uuid4()
    invoice = _invoice(org_id)
    payment = _payment(org_id, invoice.id, status="processing", amount="40")
    db = _db(_result(payment), _result(invoice))

    result = await update_payment_status(
        payment.id,
        PaymentStatusUpdate(status="completed"),
        current_user=_user(org_id),
        db=db,
    )

    assert result.status == "completed"
    assert invoice.total_paid == Decimal("40")
    assert invoice.status == "partially_paid"
    assert invoice.paid_at is None


async def test_pending_to_failed_without_invoice_effect(audit_mock):
    org_id = uuid4()
    invoice = _invoice(org_id)
    payment = _payment(org_id, invoice.id)
    db = _db(_result(payment))

    result = await update_payment_status(
        payment.id,
        PaymentStatusUpdate(status="failed"),
        current_user=_user(org_id),
        db=db,
    )

    assert result.status == "failed"
    assert invoice.total_paid == Decimal("0")
    assert invoice.status == "sent"
    assert db.execute.await_count == 1
    assert audit_mock.await_args.kwargs["action"] == "payment.status_change"


async def test_pending_to_processing_without_invoice_effect(audit_mock):
    org_id = uuid4()
    invoice = _invoice(org_id)
    payment = _payment(org_id, invoice.id)
    db = _db(_result(payment))

    result = await update_payment_status(
        payment.id,
        PaymentStatusUpdate(status="processing"),
        current_user=_user(org_id),
        db=db,
    )

    assert result.status == "processing"
    assert db.execute.await_count == 1


@pytest.mark.parametrize(
    ("current_status", "target_status"),
    [
        ("completed", "failed"),
        ("completed", "completed"),
        ("completed", "pending"),
        ("failed", "completed"),
        ("failed", "processing"),
        ("processing", "pending"),
        ("pending", "pending"),
    ],
)
async def test_invalid_transition_rejected(
    audit_mock, current_status, target_status
):
    org_id = uuid4()
    invoice = _invoice(org_id)
    payment = _payment(org_id, invoice.id, status=current_status)
    db = _db(_result(payment))

    with pytest.raises(HTTPException) as exc_info:
        await update_payment_status(
            payment.id,
            PaymentStatusUpdate(status=target_status),
            current_user=_user(org_id),
            db=db,
        )

    assert exc_info.value.status_code == 422
    assert "Transition de statut invalide" in exc_info.value.detail
    assert payment.status == current_status
    assert invoice.total_paid == Decimal("0")
    audit_mock.assert_not_awaited()


async def test_overpayment_on_completion_rejected(audit_mock):
    org_id = uuid4()
    invoice = _invoice(org_id, total="100", total_paid="80", status="partially_paid")
    payment = _payment(org_id, invoice.id, amount="50")
    db = _db(_result(payment), _result(invoice))

    with pytest.raises(HTTPException) as exc_info:
        await update_payment_status(
            payment.id,
            PaymentStatusUpdate(status="completed"),
            current_user=_user(org_id),
            db=db,
        )

    assert exc_info.value.status_code == 422
    assert payment.status == "pending"
    assert invoice.total_paid == Decimal("80")
    audit_mock.assert_not_awaited()


async def test_payment_from_other_org_not_found(audit_mock):
    org_id = uuid4()
    other_invoice = _invoice(uuid4())
    payment = _payment(uuid4(), other_invoice.id)
    db = _db(_result(None))

    with pytest.raises(HTTPException) as exc_info:
        await update_payment_status(
            payment.id,
            PaymentStatusUpdate(status="completed"),
            current_user=_user(org_id),
            db=db,
        )

    assert exc_info.value.status_code == 404
    assert payment.status == "pending"
    audit_mock.assert_not_awaited()


async def test_invoice_from_other_org_rejected_on_completion(audit_mock):
    org_id = uuid4()
    other_invoice = _invoice(uuid4())
    payment = _payment(org_id, other_invoice.id)
    db = _db(_result(payment), _result(None))

    with pytest.raises(HTTPException) as exc_info:
        await update_payment_status(
            payment.id,
            PaymentStatusUpdate(status="completed"),
            current_user=_user(org_id),
            db=db,
        )

    assert exc_info.value.status_code == 422
    assert "Facture introuvable" in exc_info.value.detail
    assert payment.status == "pending"
    audit_mock.assert_not_awaited()


def test_status_update_schema_is_closed():
    assert PaymentStatusUpdate(status="completed").status == "completed"
    with pytest.raises(ValidationError):
        PaymentStatusUpdate(status="refunded")


async def test_update_payment_reference_and_metadata(audit_mock):
    org_id = uuid4()
    payment = _payment(org_id, uuid4())
    db = _db(_result(payment))

    result = await update_payment(
        payment.id,
        PaymentUpdate(reference="REF-2", metadata_={"notes": "recu le 12"}),
        current_user=_user(org_id),
        db=db,
    )

    assert result.external_id == "REF-2"
    assert result.metadata_ == {"notes": "recu le 12"}
    audit_mock.assert_awaited_once()
    assert audit_mock.await_args.kwargs["action"] == "payment.update"


async def test_update_unknown_payment_404(audit_mock):
    org_id = uuid4()
    db = _db(_result(None))

    with pytest.raises(HTTPException) as exc_info:
        await update_payment(
            uuid4(),
            PaymentUpdate(reference="REF-2"),
            current_user=_user(org_id),
            db=db,
        )

    assert exc_info.value.status_code == 404
    audit_mock.assert_not_awaited()


async def test_delete_completed_payment_reverts_invoice(audit_mock):
    org_id = uuid4()
    invoice = _invoice(org_id, total="100", total_paid="100", status="paid")
    invoice.paid_at = datetime.now(UTC)
    payment = _payment(org_id, invoice.id, status="completed", amount="100")
    db = _db(_result(payment), _result(invoice))

    await delete_payment(
        payment.id,
        current_user=_user(org_id),
        db=db,
    )

    db.delete.assert_awaited_once_with(payment)
    assert invoice.total_paid == Decimal("0")
    assert invoice.status == "sent"
    assert invoice.paid_at is None
    audit_mock.assert_awaited_once()
    assert audit_mock.await_args.kwargs["action"] == "payment.delete"


async def test_delete_unknown_payment_404(audit_mock):
    org_id = uuid4()
    db = _db(_result(None))

    with pytest.raises(HTTPException) as exc_info:
        await delete_payment(
            uuid4(),
            current_user=_user(org_id),
            db=db,
        )

    assert exc_info.value.status_code == 404
    audit_mock.assert_not_awaited()
