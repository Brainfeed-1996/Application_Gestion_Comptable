from datetime import datetime
from decimal import Decimal
from typing import Any, Literal
from uuid import UUID

from pydantic import AliasChoices, BaseModel, Field

from app.schemas.base import BaseResponse


class PaymentResponse(BaseResponse):
    organization_id: UUID
    invoice_id: UUID
    payment_method_id: UUID
    amount: Decimal
    currency: str
    payment_type: str
    status: str
    reference: str | None = Field(
        default=None, validation_alias=AliasChoices("reference", "external_id")
    )
    payment_date: datetime | None = None
    metadata_: dict[str, Any] | None = None


class PaymentCreate(BaseModel):
    invoice_id: UUID
    payment_method_id: UUID
    amount: Decimal
    currency: str = "EUR"
    payment_type: str = "invoice"
    status: Literal["pending", "processing", "completed", "failed"] = "pending"
    reference: str | None = None
    metadata_: dict[str, Any] | None = None


class PaymentUpdate(BaseModel):
    reference: str | None = None
    metadata_: dict[str, Any] | None = None


class PaymentStatusUpdate(BaseModel):
    status: Literal["pending", "processing", "completed", "failed"]


PaymentMethodType = Literal[
    "card", "bank_transfer", "paypal", "sepa", "crypto", "check", "cash", "other"
]


class PaymentMethodCreate(BaseModel):
    type: PaymentMethodType = "card"
    name: str
    is_default: bool = False
    last4: str | None = None
    brand: str | None = None


class PaymentMethodResponse(BaseResponse):
    organization_id: UUID
    type: str
    name: str
    is_default: bool = False
    last4: str | None = None
    brand: str | None = None
