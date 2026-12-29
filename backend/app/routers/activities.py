from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models import Activity, AdminUser
from app.schemas import ActivityCreate, ActivityResponse, ActivityUpdate
from app.uploads import save_uploaded_image

router = APIRouter(prefix="/api/activities", tags=["Activities"])


@router.post("/upload-image")
async def upload_activity_image(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "activities")
    return {"url": url}


@router.get("", response_model=list[ActivityResponse])
def list_activities(
    category: Optional[str] = Query(default=None),
    highlight: Optional[bool] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Activity)
    if category and category.lower() != "all":
        query = query.filter(Activity.category.ilike(category))
    if highlight is not None:
        query = query.filter(Activity.highlight == highlight)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            Activity.title.ilike(pattern)
            | Activity.organization.ilike(pattern)
            | Activity.description.ilike(pattern)
            | Activity.location.ilike(pattern)
        )
    return query.order_by(Activity.activity_date.desc(), Activity.id.desc()).all()


@router.get("/{activity_id}", response_model=ActivityResponse)
def get_activity(activity_id: int, db: Session = Depends(get_db)):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")
    return activity


@router.post("/{activity_id}/view")
def record_activity_view(activity_id: int, db: Session = Depends(get_db)):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")
    activity.view_count = (activity.view_count or 0) + 1
    db.commit()
    db.refresh(activity)
    return {"id": activity.id, "view_count": activity.view_count}


@router.post("", response_model=ActivityResponse, status_code=status.HTTP_201_CREATED)
def create_activity(
    payload: ActivityCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    data = payload.model_dump()
    if not data.get("date_label"):
        data["date_label"] = payload.activity_date.strftime("%b %Y")
    activity = Activity(**data)
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity


@router.put("/{activity_id}", response_model=ActivityResponse)
def update_activity(
    activity_id: int,
    payload: ActivityUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(activity, key, value)

    if not activity.date_label and activity.activity_date:
        activity.date_label = activity.activity_date.strftime("%b %Y")

    db.commit()
    db.refresh(activity)
    return activity


@router.delete("/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_activity(
    activity_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    activity = db.query(Activity).filter(Activity.id == activity_id).first()
    if activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")

    db.delete(activity)
    db.commit()
    return None
