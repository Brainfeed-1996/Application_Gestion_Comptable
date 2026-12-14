from datetime import datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.base import BaseResponse


class BalanceSheetTemplateResponse(BaseResponse):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    organization_id: UUID | None = None
    name: str
    description: str | None = None
    business_type: str | None = None
    is_default: bool
    is_active: bool
    structure: dict[str, Any]


class BalanceSheetItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, arbitrary_types_allowed=True)

    id: UUID
    draft_id: UUID
    category: str
    account_code: str
    account_name: str
    amount: Decimal
    is_calculated: bool


class BalanceSheetDraftResponse(BaseResponse):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    organization_id: UUID
    template_id: UUID | None = None
    name: str
    fiscal_year: int
    status: str
    data: dict[str, Any]
    calculated_totals: dict[str, Any] | None = None
    finalized_at: datetime | None = None
    deleted_at: datetime | None = None
    items: list[BalanceSheetItemResponse] | None = None


class BalanceSheetDraftListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    data: list[BalanceSheetDraftResponse]
    page: int
    limit: int
    total: int


class BalanceSheetDraftCreate(BaseModel):
    template_id: UUID | None = None
    name: str | None = None
    fiscal_year: int | None = None
    data: dict[str, Any] = Field(default_factory=dict)


class BalanceSheetDraftUpdate(BaseModel):
    name: str | None = None
    fiscal_year: int | None = None
    status: str | None = None
    data: dict[str, Any] | None = None


class BalanceSheetDraftStatusUpdate(BaseModel):
    status: str


class BalanceSheetDuplicateRequest(BaseModel):
    name: str | None = None


class BalanceSheetQuickCreate(BaseModel):
    name: str | None = None
    fiscal_year: int | None = None
    data: dict[str, Any] = Field(default_factory=dict)


class BalanceSheetCalculatedResponse(BaseModel):
    totals: dict[str, Any]
    draft_id: UUID | None = None


class BalanceSheetValidationResponse(BaseModel):
    is_valid: bool
    difference: float
    total_actif: float
    total_passif_plus_equity: float
    message: str


class BalanceSheetTemplateCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: str | None = None
    business_type: str | None = Field(default=None, max_length=50)
    is_default: bool = False
    is_active: bool = True
    structure: dict[str, Any]


class BalanceSheetTemplateUpdate(BaseModel):
    name: str | None = Field(default=None, max_length=255)
    description: str | None = None
    business_type: str | None = Field(default=None, max_length=50)
    is_default: bool | None = None
    is_active: bool | None = None
    structure: dict[str, Any] | None = None
