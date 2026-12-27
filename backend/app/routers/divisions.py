
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Division, Organization
from app.schemas.organization import DivisionResponse

router = APIRouter(
    prefix="/divisions",
    tags=["Divisions"],
)


@router.get("", response_model=list[DivisionResponse])
def get_divisions(
    organization_slug: str = "pulsecore-technologies",
    db: Session = Depends(get_db),
):
    organization = (
        db.query(Organization)
        .filter(
            Organization.slug == organization_slug,
            Organization.is_active.is_(True),
        )
        .first()
    )

    if not organization:
        raise HTTPException(
            status_code=404,
            detail="Organization not found",
        )

    return (
        db.query(Division)
        .filter(
            Division.organization_id == organization.id,
            Division.is_active.is_(True),
        )
        .order_by(Division.name)
        .all()
    )


@router.get("/{division_id}", response_model=DivisionResponse)
def get_division(
    division_id: UUID,
    db: Session = Depends(get_db),
):
    division = (
        db.query(Division)
        .filter(
            Division.id == division_id,
            Division.is_active.is_(True),
        )
        .first()
    )

    if not division:
        raise HTTPException(
            status_code=404,
            detail="Division not found",
        )

    return division
