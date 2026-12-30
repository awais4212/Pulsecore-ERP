from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.access import UserDivisionAccess, UserProfile
from app.models.organization import Division, Role
from app.permissions import require_org_admin
from app.schemas.users import AccessEntry, UserCreate, UserResponse, UserUpdate

router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


def to_response(profile: UserProfile, db: Session) -> dict:
    rows = (
        db.query(UserDivisionAccess)
        .filter(UserDivisionAccess.user_id == profile.id)
        .all()
    )
    return {
        "id": profile.id,
        "full_name": profile.full_name,
        "email": profile.email,
        "is_active": profile.is_active,
        "is_org_admin": profile.is_org_admin,
        "access": [{"division_id": r.division_id, "role_id": r.role_id} for r in rows],
    }


def replace_access(
    profile: UserProfile, entries: list[AccessEntry], db: Session
) -> None:
    organization_id = profile.organization_id
    divisions = {
        row.id
        for row in db.query(Division).filter(Division.organization_id == organization_id)
    }
    # Organization-wide admin is the is_org_admin flag, not a division role.
    roles = {
        row.id
        for row in db.query(Role).filter(
            Role.organization_id == organization_id,
            Role.name != "Organization Admin",
        )
    }

    chosen = [entry.division_id for entry in entries]
    if len(chosen) != len(set(chosen)):
        raise HTTPException(status_code=422, detail="Each division can appear only once")
    if any(e.division_id not in divisions or e.role_id not in roles for e in entries):
        raise HTTPException(status_code=422, detail="Invalid division or role")

    db.query(UserDivisionAccess).filter(
        UserDivisionAccess.user_id == profile.id
    ).delete()

    for entry in entries:
        db.add(
            UserDivisionAccess(
                user_id=profile.id,
                division_id=entry.division_id,
                role_id=entry.role_id,
                organization_id=organization_id,
            )
        )


@router.get("", response_model=list[UserResponse])
def get_users(
    admin: dict = Depends(require_org_admin),
    db: Session = Depends(get_db),
):
    profiles = (
        db.query(UserProfile)
        .filter(UserProfile.organization_id == admin["organization_id"])
        .order_by(UserProfile.full_name)
        .all()
    )
    return [to_response(profile, db) for profile in profiles]


@router.post("", response_model=UserResponse, status_code=201)
def add_user(
    data: UserCreate,
    admin: dict = Depends(require_org_admin),
    db: Session = Depends(get_db),
):
    """Give ERP access to a login that already exists in Supabase Auth."""
    login = db.execute(
        text("SELECT id, email FROM auth.users WHERE lower(email) = lower(:email)"),
        {"email": data.email},
    ).first()

    if not login:
        raise HTTPException(
            status_code=404,
            detail="No login with this email. Create it in Supabase first.",
        )

    user_id = UUID(str(login.id))

    if db.query(UserProfile).filter(UserProfile.id == user_id).first():
        raise HTTPException(status_code=409, detail="This user is already in the ERP")

    profile = UserProfile(
        id=user_id,
        organization_id=admin["organization_id"],
        full_name=data.full_name,
        email=login.email,
        is_active=True,
        is_org_admin=data.is_org_admin,
    )
    db.add(profile)
    db.flush()  # The profile must exist before its access rows.
    replace_access(profile, data.access, db)
    db.commit()
    return to_response(profile, db)


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: UUID,
    data: UserUpdate,
    admin: dict = Depends(require_org_admin),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(UserProfile)
        .filter(
            UserProfile.id == user_id,
            UserProfile.organization_id == admin["organization_id"],
        )
        .first()
    )

    if not profile:
        raise HTTPException(status_code=404, detail="User not found")

    # Stops the last admin from locking everyone out.
    if profile.id == admin["id"] and not (data.is_active and data.is_org_admin):
        raise HTTPException(
            status_code=400,
            detail="You cannot deactivate yourself or remove your own admin access",
        )

    profile.full_name = data.full_name
    profile.is_active = data.is_active
    profile.is_org_admin = data.is_org_admin
    replace_access(profile, data.access, db)
    db.commit()
    return to_response(profile, db)