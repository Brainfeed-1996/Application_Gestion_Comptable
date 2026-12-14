from datetime import date, datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.base import BaseResponse


class InvoiceItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID | None = None
    description: str = ""
    quantity: Decimal = Decimal("1")
    unit_price: Decimal = Decimal("0")
    tax_rate: Decimal = Decimal("20")
    total_ht: Decimal = Decimal("0")
    vat_amount: Decimal = Decimal("0")
    total_ttc: Decimal = Decimal("0")


class InvoiceResponse(BaseResponse):
    organization_id: UUID
    number: str | None = None
    invoice_number: str | None = None
    status: str
    customer_name: str | None = None
    customer_email: str | None = None
    customer_address: str | None = None
    customer_vat_number: str | None = None
    issue_date: date | None = None
    due_date: date | None = None
    subtotal: Decimal = Decimal("0")
    discount_amount: Decimal = Decimal("0")
    tax_amount: Decimal = Decimal("0")
    total: Decimal
    total_paid: Decimal = Decimal("0")
    currency: str = "EUR"
    paid_at: datetime | None = None
    items: list[InvoiceItemResponse] = Field(default_factory=list)


class InvoiceLineCreate(BaseModel):
    description: str
    quantity: Decimal = Decimal("1")
    unit_price: Decimal = Decimal("0")
    tax_rate: Decimal = Decimal("20")
    discount_percent: Decimal = Decimal("0")


class InvoiceLineResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID | None = None
    description: str = ""
    quantity: Decimal = Decimal("1")
    unit_price: Decimal = Decimal("0")
    tax_rate: Decimal = Decimal("20")
    discount_percent: Decimal = Decimal("0")


class InvoiceCreate(BaseModel):
    number: str | None = None
    currency: str = "EUR"
    items: list[dict] | None = None
    customer_name: str | None = None
    customer_email: str | None = None
    customer_address: str | None = None
    customer_vat_number: str | None = None
    issue_date: date | None = None
    due_date: date | None = None


class InvoiceUpdate(BaseModel):
    number: str | None = None
    currency: str | None = None
    items: list[dict] | None = None


class InvoiceStatusUpdate(BaseModel):
    status: Literal[
        "draft", "sent", "partially_paid", "paid", "overdue", "cancelled", "refunded"
    ]
