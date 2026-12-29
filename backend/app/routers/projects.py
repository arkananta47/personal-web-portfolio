from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models import AdminUser, Project
from app.schemas import ProjectCreate, ProjectResponse, ProjectUpdate
from app.uploads import save_uploaded_image

router = APIRouter(prefix="/api/projects", tags=["Projects"])


@router.post("/upload-image")
async def upload_project_image(
    file: UploadFile = File(...),
    _: AdminUser = Depends(get_current_admin),
):
    url = await save_uploaded_image(file, "projects")
    return {"url": url}


@router.get("", response_model=list[ProjectResponse])
def list_projects(
    category: Optional[str] = Query(default=None),
    featured: Optional[bool] = Query(default=None),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Project)
    if category and category.lower() != "all":
        query = query.filter(Project.category.ilike(category))
    if featured is not None:
        query = query.filter(Project.featured == featured)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(
            Project.title.ilike(pattern)
            | Project.summary.ilike(pattern)
            | Project.description.ilike(pattern)
        )
    return query.order_by(Project.sort_order.asc(), Project.created_at.desc()).all()


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return project


@router.post("/{project_id}/view")
def record_project_view(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    project.view_count = (project.view_count or 0) + 1
    db.commit()
    db.refresh(project)
    return {"id": project.id, "view_count": project.view_count}


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    project = Project(**payload.model_dump())
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)
    return project


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    db.delete(project)
    db.commit()
    return None
