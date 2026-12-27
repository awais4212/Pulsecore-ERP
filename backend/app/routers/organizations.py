
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Organization
from app.schemas.organization import OrganizationResponse

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)


@router.get("", response_model=list[OrganizationResponse])
def get_organizations(db: Session = Depends(get_db)):
    return (
        db.query(Organization)
        .filter(Organization.is_active.is_(True))
        .order_by(Organization.name)
        .all()
    )
