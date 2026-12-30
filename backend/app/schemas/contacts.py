from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class ContactFields(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    name: str = Field(min_length=2, max_length=180)
    contact_person: str | None = Field(default=None, max_length=180)
    email: str | None = Field(default=None, max_length=255)
    phone: str | None = Field(default=None, max_length=40)
    address: str | None = Field(default=None, max_length=500)
    city: str | None = Field(default=None, max_length=100)
    ntn: str | None = Field(default=None, max_length=30)
    strn: str | None = Field(default=None, max_length=30)
    is_client: bool = False
    is_supplier: bool = False

    @field_validator("contact_person", "email", "phone", "address", "city", "ntn", "strn")
    @classmethod
    def blank_to_none(cls, value):
        return value or None

    @field_validator("email")
    @classmethod
    def check_email(cls, value):
        if value and ("@" not in value or " " in value):
            raise ValueError("Enter a valid email address")
        return value

    @model_validator(mode="after")
    def needs_a_type(self):
        if not (self.is_client or self.is_supplier):
            raise ValueError("Choose client, supplier or both")
        return self


class ContactCreate(ContactFields):
    division_id: UUID


class ContactUpdate(ContactFields):
    is_active: bool


class ContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    division_id: UUID
    name: str
    contact_person: str | None
    email: str | None
    phone: str | None
    address: str | None
    city: str | None
    ntn: str | None
    strn: str | None
    is_client: bool
    is_supplier: bool
    is_active: bool
