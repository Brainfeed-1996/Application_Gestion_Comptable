from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.base import BaseResponse


class InvoiceResponse(BaseResponse):
    organization_id: UUID
    number: Optional[str] = None
    status: str
    total: Decimal
    total_paid: Decimal = Decimal("0")
    currency: str = "EUR"
    paid_at: Optional[datetime] = None


class InvoiceLineCreate(BaseModel):
    description: str
    quantity: Decimal = Decimal("1")
    unit_price: Decimal = Decimal("0")
    tax_rate: Decimal = Decimal("20")
    discount_percent: Decimal = Decimal("0")


class InvoiceLineResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Optional[UUID] = None
    description: str = ""
    quantity: Decimal = Decimal("1")
    unit_price: Decimal = Decimal("0")
    tax_rate: Decimal = Decimal("20")
    discount_percent: Decimal = Decimal("0")


class InvoiceCreate(BaseModel):
    number: Optional[str] = None
    currency: str = "EUR"
    items: Optional[list[dict]] = None
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    customer_address: Optional[str] = None
    customer_vat_number: Optional[str] = None
    issue_date: Optional[date] = None
    due_date: Optional[date] = None


class InvoiceUpdate(BaseModel):
    number: Optional[str] = None
    currency: Optional[str] = None
    items: Optional[list[dict]] = None


class InvoiceStatusUpdate(BaseModel):
    status: Literal[
        "draft", "sent", "partially_paid", "paid", "overdue", "cancelled", "refunded"
    ]
