"""Roundtrip response schemas + robustness balance-sheet (audit CRUD).

Couvre les correctifs suite à l'audit « les créations ne s'ajoutent pas » :
- PaymentResponse.reference doit refléter external_id (colonne stockée).
- InvoiceResponse doit exposer les champs persistés à la création
  (customer_*, issue_date/due_date, sous-totaux).
- BalanceSheetTemplateService.get_default_template ne doit jamais lever
  d'erreur 500 sur 0 ou plusieurs templates par défaut (404 propre si 0).
- _initialize_items_from_template tolère les structures non-PCG
  (ex. {"sections": [...]} du frontend, côtés vides) sans 500.
"""

from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from uuid import uuid4

import pytest

from app.core.exceptions import NotFoundException
from app.models.invoice import Invoice
from app.models.payment import Payment
from app.schemas.invoice import InvoiceResponse
from app.schemas.payment import PaymentResponse
from app.services.balance_sheet_service import BalanceSheetTemplateService

NOW = datetime.now(UTC)


def _payment(reference: str | None = "REF-PAY-1") -> Payment:
    return Payment(
        id=uuid4(),
        organization_id=uuid4(),
        invoice_id=uuid4(),
        payment_method_id=uuid4(),
        amount=Decimal("60"),
        currency="EUR",
        payment_type="invoice",
        status="pending",
        external_id=reference,
        metadata_={"note": "audit"},
        payment_date=NOW,
        created_at=NOW,
        updated_at=NOW,
    )


def test_payment_response_reference_comes_from_external_id():
    response = PaymentResponse.model_validate(_payment())
    assert response.reference == "REF-PAY-1"
    assert response.model_dump(by_alias=True)["reference"] == "REF-PAY-1"


def test_payment_response_reference_none_without_external_id():
    response = PaymentResponse.model_validate(_payment(reference=None))
    assert response.reference is None


def test_invoice_response_exposes_persisted_create_fields():
    invoice = Invoice(
        id=uuid4(),
        organization_id=uuid4(),
        invoice_number="FACT-AUDIT-001",
        customer_name="Client Facture",
        customer_email="facture@example.com",
        customer_address="3 rue Facture",
        customer_vat_number="FR12345678901",
        issue_date=date(2026, 1, 15),
        due_date=date(2026, 2, 15),
        status="draft",
        subtotal=Decimal("100"),
        discount_amount=Decimal("0"),
        tax_amount=Decimal("20"),
        total=Decimal("120"),
        total_paid=Decimal("0"),
        currency="EUR",
        paid_at=None,
        created_at=NOW,
        updated_at=NOW,
    )
    response = InvoiceResponse.model_validate(invoice)
    assert response.number == "FACT-AUDIT-001"
    assert response.invoice_number == "FACT-AUDIT-001"
    assert response.customer_name == "Client Facture"
    assert response.customer_email == "facture@example.com"
    assert response.customer_address == "3 rue Facture"
    assert response.customer_vat_number == "FR12345678901"
    assert response.issue_date == date(2026, 1, 15)
    assert response.due_date == date(2026, 2, 15)
    assert response.subtotal == Decimal("100")
    assert response.tax_amount == Decimal("20")
    assert response.total == Decimal("120")


def _service_with_first(first):
    result = MagicMock()
    result.scalars.return_value.first.return_value = first
    db = AsyncMock()
    db.execute = AsyncMock(return_value=result)
    return BalanceSheetTemplateService(db=db, org_id=uuid4())


async def test_get_default_template_returns_first_when_several_defaults():
    template = SimpleNamespace(id=uuid4(), name="Bilan standard EI")
    service = _service_with_first(template)
    assert await service.get_default_template() is template


async def test_get_default_template_not_found_when_none():
    service = _service_with_first(None)
    with pytest.raises(NotFoundException):
        await service.get_default_template()


async def test_initialize_items_tolerates_sections_structure():
    db = AsyncMock()
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.refresh = AsyncMock()
    service = BalanceSheetTemplateService(db=db, org_id=uuid4())
    draft = SimpleNamespace(id=uuid4())
    template = SimpleNamespace(
        structure={
            "sections": [
                {"titre": "Actif", "items": [{"code": "512", "label": "Banque", "amount": 100}]}
            ],
            "assets": {},
            "liabilities": {
                "categories": [
                    {"code": "1", "name": "Capitaux", "accounts": [{"code": "101", "name": "Capital"}]},
                    {"code": "4"},
                    "ignore",
                ]
            },
        }
    )
    await service._initialize_items_from_template(draft, template)
    added = [call.args[0] for call in db.add.call_args_list]
    assert len(added) == 1
    assert added[0].account_code == "101"
    assert added[0].account_name == "Capital"
    assert added[0].category == "liability"
