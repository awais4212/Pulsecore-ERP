from uuid import UUID

from pydantic import BaseModel


class DivisionAccess(BaseModel):
    id: UUID
    name: str
    slug: str
    role: str


class CurrentUserResponse(BaseModel):
    id: UUID
    organization_id: UUID
    full_name: str
    email: str
    is_org_admin: bool
    divisions: list[DivisionAccess]