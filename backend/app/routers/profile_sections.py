from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models import Achievement, AdminUser, Certification, Education, Experience, Project
from app.schemas import (
    AchievementCreate,
    AchievementResponse,
    AchievementUpdate,
    CertificationCreate,
    CertificationResponse,
    CertificationUpdate,
    EducationCreate,
    EducationResponse,
    EducationUpdate,
    ExperienceCreate,
    ExperienceResponse,
    ExperienceUpdate,
    ReorderRequest,
)
from app.uploads import save_uploaded_image

router = APIRouter(prefix="/api", tags=["Profile Sections"])

REORDERABLE_MODELS = {
    "educations": Education,
    "experiences": Experience,
    "certifications": Certification,
    "achievements": Achievement,
    "projects": Project,
}


@router.put("/reorder/{resource}")
def reorder_items(
    resource: str,
    payload: ReorderRequest,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    model = REORDERABLE_MODELS.get(resource)
    if model is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Resource '{resource}' cannot be reordered",
        )
    for index, item_id in enumerate(payload.ids, start=1):
        row = db.query(model).filter(model.id == item_id).first()
        if row is not None:
            row.sort_order = index
    db.commit()
    return {"status": "ok", "resource": resource, "count": len(payload.ids)}


# -------------------- EDUCATIONS --------------------
@router.post("/educations/upload-logo")
async def upload_education_logo(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "logos")
    return {"url": url}


@router.get("/educations", response_model=list[EducationResponse])
def list_educations(db: Session = Depends(get_db)):
    return db.query(Education).order_by(Education.sort_order.asc(), Education.id.desc()).all()


@router.post("/educations", response_model=EducationResponse, status_code=status.HTTP_201_CREATED)
def create_education(
    payload: EducationCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = Education(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/educations/{item_id}", response_model=EducationResponse)
def update_education(
    item_id: int,
    payload: EducationUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Education).filter(Education.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/educations/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_education(
    item_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Education).filter(Education.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education not found")
    db.delete(item)
    db.commit()
    return None


# -------------------- EXPERIENCES --------------------
@router.post("/experiences/upload-logo")
async def upload_experience_logo(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "logos")
    return {"url": url}


@router.post("/experiences/upload-image")
async def upload_experience_image(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "experiences")
    return {"url": url}


@router.get("/experiences", response_model=list[ExperienceResponse])
def list_experiences(db: Session = Depends(get_db)):
    return db.query(Experience).order_by(Experience.sort_order.asc(), Experience.id.desc()).all()


@router.post("/experiences", response_model=ExperienceResponse, status_code=status.HTTP_201_CREATED)
def create_experience(
    payload: ExperienceCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = Experience(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/experiences/{item_id}", response_model=ExperienceResponse)
def update_experience(
    item_id: int,
    payload: ExperienceUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Experience).filter(Experience.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/experiences/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_experience(
    item_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Experience).filter(Experience.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found")
    db.delete(item)
    db.commit()
    return None


# -------------------- CERTIFICATIONS --------------------
@router.get("/certifications", response_model=list[CertificationResponse])
def list_certifications(db: Session = Depends(get_db)):
    return (
        db.query(Certification)
        .order_by(Certification.sort_order.asc(), Certification.id.desc())
        .all()
    )


@router.post(
    "/certifications", response_model=CertificationResponse, status_code=status.HTTP_201_CREATED
)
def create_certification(
    payload: CertificationCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = Certification(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/certifications/{item_id}", response_model=CertificationResponse)
def update_certification(
    item_id: int,
    payload: CertificationUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Certification).filter(Certification.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/certifications/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(
    item_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Certification).filter(Certification.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found")
    db.delete(item)
    db.commit()
    return None


# -------------------- ACHIEVEMENTS / AWARDS --------------------
@router.get("/achievements", response_model=list[AchievementResponse])
def list_achievements(db: Session = Depends(get_db)):
    return (
        db.query(Achievement)
        .order_by(Achievement.sort_order.asc(), Achievement.id.desc())
        .all()
    )


@router.post(
    "/achievements", response_model=AchievementResponse, status_code=status.HTTP_201_CREATED
)
def create_achievement(
    payload: AchievementCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = Achievement(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/achievements/{item_id}", response_model=AchievementResponse)
def update_achievement(
    item_id: int,
    payload: AchievementUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Achievement).filter(Achievement.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/achievements/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_achievement(
    item_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    item = db.query(Achievement).filter(Achievement.id == item_id).first()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found")
    db.delete(item)
    db.commit()
    return None
