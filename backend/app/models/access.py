from sqlalchemy import Boolean, Column, String
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True)
    organization_id = Column(UUID(as_uuid=True), nullable=False)
    full_name = Column(String(180), nullable=False)
    email = Column(String(255), nullable=False)
    is_active = Column(Boolean, nullable=False)
    is_org_admin = Column(Boolean, nullable=False)


class UserDivisionAccess(Base):
    __tablename__ = "user_division_access"

    user_id = Column(UUID(as_uuid=True), primary_key=True)
    division_id = Column(UUID(as_uuid=True), primary_key=True)
    role_id = Column(UUID(as_uuid=True), nullable=False)
    organization_id = Column(UUID(as_uuid=True), nullable=False)