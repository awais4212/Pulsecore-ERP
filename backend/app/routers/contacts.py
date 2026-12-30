from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.contact import Contact
from app.schemas.contacts import ContactCreate, ContactResponse, ContactUpdate
from app.security import get_current_user

router = APIRouter(
    prefix="/contacts",
    tags=["Clients and suppliers"],
)

# Viewers can read but not change records.
WRITE_ROLES = {"Organization Admin", "Division Manager", "Employee"}


def require_write(user: dict, division_id: UUID) -> None:
    role = next(
        (d["role"] for d in user["divisions"] if d["id"] == division_id), None
    )
    if role not in WRITE_ROLES:
        raise HTTPException(
            status_code=403, detail="You cannot change records in this division"
        )


def visible_contacts(user: dict, db: Session):
    return db.query(Contact).filter(
        Contact.organization_id == user["organization_id"],
        Contact.division_id.in_([d["id"] for d in user["divisions"]]),
    )


def save(db: Session, contact: Contact) -> Contact:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This division already has a record with this name",
        )
    db.refresh(contact)
    return contact


@router.get("", response_model=list[ContactResponse])
def get_contacts(
    type: Literal["client", "supplier"],
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    flag = Contact.is_client if type == "client" else Contact.is_supplier
    return visible_contacts(user, db).filter(flag.is_(True)).order_by(Contact.name).all()


@router.post("", response_model=ContactResponse, status_code=201)
def create_contact(
    data: ContactCreate,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    require_write(user, data.division_id)
    contact = Contact(organization_id=user["organization_id"], **data.model_dump())
    db.add(contact)
    return save(db, contact)


@router.put("/{contact_id}", response_model=ContactResponse)
def update_contact(
    contact_id: UUID,
    data: ContactUpdate,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contact = visible_contacts(user, db).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Record not found")

    require_write(user, contact.division_id)
    for field, value in data.model_dump().items():
        setattr(contact, field, value)
    return save(db, contact)
