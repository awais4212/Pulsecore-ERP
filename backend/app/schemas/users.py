from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class AccessEntry(BaseModel):
    division_id: UUID
    role_id: UUID


class UserFields(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    full_name: str = Field(min_length=2, max_length=180)
    is_org_admin: bool = False
    access: list[AccessEntry] = []


class UserCreate(UserFields):
    email: str = Field(max_length=255, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class UserUpdate(UserFields):
    is_active: bool


class UserResponse(BaseModel):
    id: UUID
    full_name: str
    email: str
    is_active: bool
    is_org_admin: bool
    access: list[AccessEntry]