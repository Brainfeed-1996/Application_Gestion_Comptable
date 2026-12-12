from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .base import BaseSchema


class ClientBase(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    name: str = Field(max_length=255, description="Client name")
    email: str | None = Field(default=None, max_length=255, description="Email address")
    phone: str | None = Field(default=None, max_length=20, description="Phone number")
    address: str | None = Field(default=None, description="Address")
    city: str | None = Field(default=None, max_length=100, description="City")
    postal_code: str | None = Field(default=None, max_length=10, description="Postal code")
    country: str = Field(default="FR", min_length=2, max_length=2, description="Country code (ISO 3166-1 alpha-2)")
    siren: str | None = Field(default=None, max_length=9, description="SIREN number")
    naf_code: str | None = Field(default=None, max_length=5, description="NAF code")
    is_active: bool = Field(default=True, description="Whether the client is active")
    is_supplier: bool = Field(default=False, description="Whether the client is also a supplier")

    @field_validator("country")
    @classmethod
    def validate_country(cls, v: str) -> str:
        return v.upper()

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str | None) -> str | None:
        if v is not None:
            v = v.strip().lower()
        return v


class ClientCreate(ClientBase):
    pass


class ClientUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, max_length=255)
    email: str | None = Field(default=None, max_length=255)
    phone: str | None = Field(default=None, max_length=20)
    address: str | None = Field(default=None)
    city: str | None = Field(default=None, max_length=100)
    postal_code: str | None = Field(default=None, max_length=10)
    country: str | None = Field(default=None, min_length=2, max_length=2)
    siren: str | None = Field(default=None, max_length=9)
    naf_code: str | None = Field(default=None, max_length=5)
    is_active: bool | None = Field(default=None)
    is_supplier: bool | None = Field(default=None)

    @field_validator("country")
    @classmethod
    def validate_country(cls, v: str | None) -> str | None:
        return v.upper() if v else v

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str | None) -> str | None:
        if v is not None:
            v = v.strip().lower()
        return v


class ClientResponse(BaseSchema):
    name: str
    email: str | None = None
    phone: str | None = None
    address: str | None = None
    city: str | None = None
    postal_code: str | None = None
    country: str
    siren: str | None = None
    naf_code: str | None = None
    is_active: bool
    is_supplier: bool
    organization_id: UUID
    created_at: datetime
    updated_at: datetime
