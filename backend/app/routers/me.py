from fastapi import APIRouter, Depends

from app.schemas.access import CurrentUserResponse
from app.security import get_current_user

router = APIRouter(prefix="/me", tags=["Current user"])


@router.get("", response_model=CurrentUserResponse)
def get_me(user: dict = Depends(get_current_user)):
    return user