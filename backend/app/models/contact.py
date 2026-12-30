from uuid import uuid4

from sqlalchemy import Boolean, Column, String, Text
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class Contact(Base):
    __tablename__ = "contacts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    organization_id = Column(UUID(as_uuid=True), nullable=False)
    division_id = Column(UUID(as_uuid=True), nullable=False)
    name = Column(String(180), nullable=False)
    contact_person = Column(String(180))
    email = Column(String(255))
    phone = Column(String(40))
    address = Column(Text)
    city = Column(String(100))
    ntn = Column(String(30))
    strn = Column(String(30))
    is_client = Column(Boolean, nullable=False)
    is_supplier = Column(Boolean, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
