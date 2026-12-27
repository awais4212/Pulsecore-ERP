
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Organization, Role
from app.schemas.organization import RoleResponse

router = APIRouter(
    prefix="/roles",
    tags=["Roles"],
)


@router.get("", response_model=list[RoleResponse])
def get_roles(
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
        db.query(Role)
        .filter(Role.organization_id == organization.id)
        .order_by(Role.name)
        .all()
    )
