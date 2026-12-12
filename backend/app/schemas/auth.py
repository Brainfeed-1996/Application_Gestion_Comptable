
from pydantic import BaseModel, ConfigDict, EmailStr

from .user import UserLogin, UserResponse

__all__ = [
    "TokenData",
    "TokenResponse",
    "UserBase",
    "UserLogin",
    "UserRegister",
    "UserResponse",
]


class UserBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    email: str
    full_name: str


class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenData(BaseModel):
    sub: str | None = None
    exp: int | None = None
