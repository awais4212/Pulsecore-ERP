import os
from uuid import UUID

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.access import UserDivisionAccess, UserProfile
from app.models.organization import Division, Role

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")

bearer = HTTPBearer(auto_error=False)


def unauthorized():
    return HTTPException(
        status_code=401,
        detail="Please sign in again",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_auth_user_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> UUID:
    """Ask Supabase Auth who owns this access token."""
    if not credentials:
        raise unauthorized()

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(status_code=500, detail="Authentication is not configured")

    try:
        response = httpx.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={
                "apikey": SUPABASE_KEY,
                "Authorization": f"Bearer {credentials.credentials}",
            },
            timeout=10,
        )
    except httpx.HTTPError:
        raise HTTPException(status_code=503, detail="Authentication service unavailable")

    if response.status_code in (401, 403):
        raise unauthorized()
    if response.status_code != 200:
        raise HTTPException(status_code=503, detail="Authentication service unavailable")

    return UUID(response.json()["id"])


def get_current_user(
    user_id: UUID = Depends(get_auth_user_id),
    db: Session = Depends(get_db),
) -> dict:
    """Load the ERP profile and the divisions this user may access."""
    profile = db.query(UserProfile).filter(UserProfile.id == user_id).first()

    if not profile or not profile.is_active:
        raise HTTPException(status_code=403, detail="You do not have access to this ERP")

    active_divisions = db.query(Division).filter(
        Division.organization_id == profile.organization_id,
        Division.is_active.is_(True),
    )

    if profile.is_org_admin:
        rows = [
            (division, "Organization Admin")
            for division in active_divisions.order_by(Division.name).all()
        ]
    else:
        rows = (
            active_divisions.join(
                UserDivisionAccess, UserDivisionAccess.division_id == Division.id
            )
            .join(Role, Role.id == UserDivisionAccess.role_id)
            .filter(UserDivisionAccess.user_id == profile.id)
            .add_columns(Role.name)
            .order_by(Division.name)
            .all()
        )

    return {
        "id": profile.id,
        "organization_id": profile.organization_id,
        "full_name": profile.full_name,
        "email": profile.email,
        "is_org_admin": profile.is_org_admin,
        "divisions": [
            {"id": division.id, "name": division.name, "slug": division.slug, "role": role}
            for division, role in rows
        ],
    }