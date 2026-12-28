from fastapi import Depends, HTTPException

from app.security import get_current_user


def require_org_admin(user: dict = Depends(get_current_user)) -> dict:
    if not user["is_org_admin"]:
        raise HTTPException(status_code=403, detail="Organization admin access required")
    return user