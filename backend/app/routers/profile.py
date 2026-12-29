from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models import AdminUser, Profile
from app.schemas import ProfileResponse, ProfileUpdate
from app.uploads import save_uploaded_image

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.get("", response_model=ProfileResponse)
def get_profile(db: Session = Depends(get_db)):
    profile = db.query(Profile).order_by(Profile.id.asc()).first()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile has not been configured yet",
        )
    return profile


@router.put("", response_model=ProfileResponse)
def update_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    profile = db.query(Profile).order_by(Profile.id.asc()).first()
    data = payload.model_dump()
    if profile is None:
        profile = Profile(**data)
        db.add(profile)
    else:
        for key, value in data.items():
            setattr(profile, key, value)

    db.commit()
    db.refresh(profile)
    return profile


@router.post("/upload-avatar")
async def upload_profile_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "avatars")
    profile = db.query(Profile).order_by(Profile.id.asc()).first()
    if profile is not None:
        profile.avatar_url = url
        db.commit()
        db.refresh(profile)
    return {"url": url}


@router.post("/upload-banner")
async def upload_profile_banner(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "banners")
    profile = db.query(Profile).order_by(Profile.id.asc()).first()
    if profile is not None:
        profile.banner_url = url
        db.commit()
        db.refresh(profile)
    return {"url": url}
