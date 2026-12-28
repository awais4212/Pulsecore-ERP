from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Organization
from app.schemas.organization import OrganizationResponse
from app.security import get_current_user

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)


@router.get("", response_model=list[OrganizationResponse])
def get_organizations(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Organization)
        .filter(
            Organization.id == user["organization_id"],
            Organization.is_active.is_(True),
        )
        .all()
    )