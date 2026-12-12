from enum import StrEnum

from pydantic import BaseModel, ConfigDict


class Currency(StrEnum):
    EUR = "EUR"
    USD = "USD"
    GBP = "GBP"
    CHF = "CHF"
    CAD = "CAD"
    AUD = "AUD"
    JPY = "JPY"
    CNY = "CNY"
    SEK = "SEK"
    NOK = "NOK"
    DKK = "DKK"
    PLN = "PLN"
    CZK = "CZK"
    HUF = "HUF"
    RON = "RON"
    BGN = "BGN"
    HRK = "HRK"


class TransactionDirection(StrEnum):
    DEBIT = "debit"
    CREDIT = "credit"


class InvoiceStatus(StrEnum):
    DRAFT = "draft"
    SENT = "sent"
    PAID = "paid"
    PARTIALLY_PAID = "partially_paid"
    OVERDUE = "overdue"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class QuoteStatus(StrEnum):
    DRAFT = "draft"
    SENT = "sent"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    EXPIRED = "expired"


class AccountType(StrEnum):
    BANK = "bank"
    CASH = "cash"
    CREDIT_CARD = "credit_card"
    PAYPAL = "paypal"
    CRYPTO = "crypto"
    OTHER = "other"


class PaymentType(StrEnum):
    INVOICE = "invoice"
    SUBSCRIPTION = "subscription"
    ONE_TIME = "one_time"
    REFUND = "refund"


class PaymentStatus(StrEnum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    REFUNDED = "refunded"
    CANCELLED = "cancelled"


class TransactionStatus(StrEnum):
    PENDING = "pending"
    POSTED = "posted"
    RECONCILED = "reconciled"
    CANCELLED = "cancelled"


class TransactionSource(StrEnum):
    MANUAL = "manual"
    BANK_IMPORT = "bank_import"
    INVOICE = "invoice"
    PAYMENT = "payment"
    RECONCILIATION = "reconciliation"


class BankConnectionStatus(StrEnum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    ERROR = "error"
    EXPIRED = "expired"
    REVOKED = "revoked"


class SyncFrequency(StrEnum):
    DAILY = "daily"
    HOURLY = "hourly"
    REALTIME = "realtime"
    WEEKLY = "weekly"


class PaginationMeta(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    page: int
    limit: int
    total: int
    total_pages: int


class ErrorResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    error: str
    details: dict | None = None
    status_code: int


class SuccessResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    success: bool = True
    message: str


class IDResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    message: str = "Created successfully"
