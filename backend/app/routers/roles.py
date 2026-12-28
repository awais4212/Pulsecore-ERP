from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.organization import Role
from app.schemas.organization import RoleResponse
from app.security import get_current_user

router = APIRouter(
    prefix="/roles",
    tags=["Roles"],
)


@router.get("", response_model=list[RoleResponse])
def get_roles(
    user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not user["is_org_admin"]:
        raise HTTPException(status_code=403, detail="Organization admin access required")

    return (
        db.query(Role)
        .filter(Role.organization_id == user["organization_id"])
        .order_by(Role.name)
        .all()
    )