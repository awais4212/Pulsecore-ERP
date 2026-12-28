from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Division
from app.schemas.organization import DivisionResponse
from app.security import get_current_user

router = APIRouter(
    prefix="/divisions",
    tags=["Divisions"],
)


def allowed_ids(user: dict) -> list[UUID]:
    return [division["id"] for division in user["divisions"]]


@router.get("", response_model=list[DivisionResponse])
def get_divisions(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Division)
        .filter(Division.id.in_(allowed_ids(user)))
        .order_by(Division.name)
        .all()
    )


@router.get("/{division_id}", response_model=DivisionResponse)
def get_division(
    division_id: UUID,
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    division = None

    if division_id in allowed_ids(user):
        division = db.query(Division).filter(Division.id == division_id).first()

    # Same answer for "missing" and "not yours", so IDs reveal nothing.
    if not division:
        raise HTTPException(status_code=404, detail="Division not found")

    return division