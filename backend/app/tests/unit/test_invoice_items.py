from __future__ import annotations

from decimal import Decimal

from app.models.invoice import InvoiceItem


def test_invoice_item_computed_totals():
    item = InvoiceItem(description="A", quantity=Decimal("3"), unit_price=Decimal("33.333"), tax_rate=Decimal("20"))
    assert item.total_ht == Decimal("100.00")
    item2 = InvoiceItem(description="B", quantity=Decimal("1"), unit_price=Decimal("10"), tax_rate=Decimal("5.5"))
    assert item2.total_ht == Decimal("10.00")
    assert item2.vat_amount == Decimal("0.55")
    assert item2.total_ttc == Decimal("10.55")
