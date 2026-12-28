from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Organization
from app.permissions import require_org_admin
from app.schemas.organization import OrganizationResponse
from app.schemas.updates import OrganizationUpdate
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


@router.put("/{organization_id}", response_model=OrganizationResponse)
def update_organization(
    organization_id: UUID,
    changes: OrganizationUpdate,
    user: dict = Depends(require_org_admin),
    db: Session = Depends(get_db),
):
    organization = None

    if organization_id == user["organization_id"]:
        organization = (
            db.query(Organization).filter(Organization.id == organization_id).first()
        )

    if not organization:
        raise HTTPException(status_code=404, detail="Organization not found")

    organization.name = changes.name
    organization.legal_name = changes.legal_name or None
    db.commit()
    db.refresh(organization)
    return organization