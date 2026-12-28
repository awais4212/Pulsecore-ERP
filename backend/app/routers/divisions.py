from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Division
from app.permissions import require_org_admin
from app.schemas.organization import DivisionResponse
from app.schemas.updates import DivisionUpdate
from app.security import get_current_user

router = APIRouter(
    prefix="/divisions",
    tags=["Divisions"],
)


def visible_divisions(user: dict, db: Session):
    query = db.query(Division).filter(
        Division.organization_id == user["organization_id"]
    )

    # Admins also see inactive divisions, so they can reactivate them.
    if user["is_org_admin"]:
        return query

    return query.filter(Division.id.in_([d["id"] for d in user["divisions"]]))


def find_division(division_id: UUID, user: dict, db: Session) -> Division:
    division = visible_divisions(user, db).filter(Division.id == division_id).first()

    # Same answer for "missing" and "not yours", so IDs reveal nothing.
    if not division:
        raise HTTPException(status_code=404, detail="Division not found")

    return division


@router.get("", response_model=list[DivisionResponse])
def get_divisions(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return visible_divisions(user, db).order_by(Division.name).all()


@router.get("/{division_id}", response_model=DivisionResponse)
def get_division(
    division_id: UUID,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return find_division(division_id, user, db)


@router.put("/{division_id}", response_model=DivisionResponse)
def update_division(
    division_id: UUID,
    changes: DivisionUpdate,
    user: dict = Depends(require_org_admin),
    db: Session = Depends(get_db),
):
    division = find_division(division_id, user, db)
    division.name = changes.name
    division.description = changes.description or None
    division.is_active = changes.is_active

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A division with this name already exists")

    db.refresh(division)
    return division