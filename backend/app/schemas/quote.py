from datetime import date
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from .base import BaseSchema
from .invoice import InvoiceLineCreate, InvoiceLineResponse


class QuoteBase(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    customer_name: str = Field(max_length=255)
    customer_email: EmailStr | None = None
    customer_address: str | None = None
    customer_vat_number: str | None = Field(default=None, max_length=20)
    issue_date: date
    valid_until: date
    lines: list[InvoiceLineCreate] = Field(min_length=1)
    currency: str = Field(default="EUR", min_length=3, max_length=3)
    notes: str | None = None
    terms: str | None = None

    @field_validator("currency")
    @classmethod
    def validate_currency(cls, v: str) -> str:
        return v.upper()

    @model_validator(mode="after")
    def validate_dates(self) -> "QuoteBase":
        if self.valid_until < self.issue_date:
            raise ValueError("valid_until cannot be before issue_date")
        return self


class QuoteCreate(QuoteBase):
    pass


class QuoteUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: str | None = None
    customer_name: str | None = Field(default=None, max_length=255)
    customer_email: EmailStr | None = None
    customer_address: str | None = None
    customer_vat_number: str | None = Field(default=None, max_length=20)
    notes: str | None = None
    terms: str | None = None


class QuoteResponse(BaseSchema):
    organization_id: UUID
    quote_number: str
    status: str
    customer_name: str
    customer_email: str | None = None
    customer_address: str | None = None
    customer_vat_number: str | None = None
    issue_date: date
    valid_until: date
    subtotal: Decimal
    discount_amount: Decimal
    tax_amount: Decimal
    total: Decimal
    currency: str
    notes: str | None = None
    terms: str | None = None
    pdf_url: str | None = None
    converted_to_invoice_id: UUID | None = None
    lines: list[InvoiceLineResponse] = Field(default_factory=list)
