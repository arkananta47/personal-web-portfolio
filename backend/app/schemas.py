from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4, max_length=128)


class AdminUserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: AdminUserResponse


class ProfileBase(BaseModel):
    full_name: str = Field(min_length=1, max_length=160)
    callsign: str = Field(default="", max_length=60)
    headline: str = Field(min_length=1, max_length=220)
    bio: str = Field(min_length=1)
    location: str = Field(default="Surabaya, Indonesia", max_length=120)
    home_base_code: str = Field(default="ITS", max_length=40)
    email: str = Field(default="", max_length=255)
    github_url: str = Field(default="", max_length=500)
    linkedin_url: str = Field(default="", max_length=500)
    website_url: str = Field(default="", max_length=500)
    avatar_url: str = Field(default="", max_length=500)
    banner_url: str = Field(default="", max_length=500)
    resume_url: str = Field(default="", max_length=500)
    availability: str = Field(default="Open to opportunities", max_length=120)
    skills: list[str] = Field(default_factory=list)
    years_experience: str = Field(default="ITS", max_length=40)


class ProfileUpdate(ProfileBase):
    pass


class ProfileResponse(ProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    updated_at: Optional[datetime] = None


class ProjectLink(BaseModel):
    label: str = Field(default="", max_length=80)
    url: str = Field(min_length=1, max_length=500)


class ProjectPhoto(BaseModel):
    image_url: str = Field(min_length=1, max_length=500)
    caption: str = Field(default="", max_length=240)


class ProjectBase(BaseModel):
    flight_code: str = Field(default="", max_length=24)
    title: str = Field(min_length=1, max_length=160)
    summary: str = Field(min_length=1, max_length=320)
    description: str = Field(min_length=1)
    category: str = Field(default="Data Science", max_length=60)
    route_from: str = Field(default="", max_length=24)
    route_to: str = Field(default="", max_length=24)
    tech_stack: list[str] = Field(default_factory=list)
    live_url: str = Field(default="", max_length=500)
    repo_url: str = Field(default="", max_length=500)
    links: list[ProjectLink] = Field(default_factory=list)
    image_url: str = Field(default="", max_length=500)
    gallery: list[ProjectPhoto] = Field(default_factory=list)
    featured: bool = False
    year: str = Field(default="2026", max_length=12)
    status: str = Field(default="Completed", max_length=40)
    sort_order: int = 0

    @field_validator("links", "gallery", mode="before")
    @classmethod
    def coerce_null_list(cls, value):
        return [] if value is None else value


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    flight_code: Optional[str] = Field(default=None, max_length=24)
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    summary: Optional[str] = Field(default=None, min_length=1, max_length=320)
    description: Optional[str] = Field(default=None, min_length=1)
    category: Optional[str] = Field(default=None, max_length=60)
    route_from: Optional[str] = Field(default=None, max_length=24)
    route_to: Optional[str] = Field(default=None, max_length=24)
    tech_stack: Optional[list[str]] = None
    live_url: Optional[str] = Field(default=None, max_length=500)
    repo_url: Optional[str] = Field(default=None, max_length=500)
    links: Optional[list[ProjectLink]] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    gallery: Optional[list[ProjectPhoto]] = None
    featured: Optional[bool] = None
    year: Optional[str] = Field(default=None, max_length=12)
    status: Optional[str] = Field(default=None, max_length=40)
    sort_order: Optional[int] = None


class ProjectResponse(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    view_count: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ActivityBase(BaseModel):
    flight_code: str = Field(default="", max_length=24)
    title: str = Field(min_length=1, max_length=180)
    category: str = Field(default="Workshop", max_length=60)
    organization: str = Field(default="", max_length=160)
    location: str = Field(default="", max_length=160)
    activity_date: date
    date_label: str = Field(default="", max_length=60)
    description: str = Field(min_length=1)
    impact: str = Field(default="", max_length=240)
    link_url: str = Field(default="", max_length=500)
    image_url: str = Field(default="", max_length=500)
    highlight: bool = False


class ActivityCreate(ActivityBase):
    pass


class ActivityUpdate(BaseModel):
    flight_code: Optional[str] = Field(default=None, max_length=24)
    title: Optional[str] = Field(default=None, min_length=1, max_length=180)
    category: Optional[str] = Field(default=None, max_length=60)
    organization: Optional[str] = Field(default=None, max_length=160)
    location: Optional[str] = Field(default=None, max_length=160)
    activity_date: Optional[date] = None
    date_label: Optional[str] = Field(default=None, max_length=60)
    description: Optional[str] = Field(default=None, min_length=1)
    impact: Optional[str] = Field(default=None, max_length=240)
    link_url: Optional[str] = Field(default=None, max_length=500)
    image_url: Optional[str] = Field(default=None, max_length=500)
    highlight: Optional[bool] = None


class ActivityResponse(ActivityBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    view_count: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


# --- LinkedIn-style Profile Sections ---

class EducationBase(BaseModel):
    institution: str = Field(min_length=1, max_length=200)
    degree: str = Field(default="", max_length=160)
    field_of_study: str = Field(default="", max_length=160)
    start_date: str = Field(default="", max_length=40)
    end_date: str = Field(default="", max_length=40)
    is_current: bool = False
    gpa: str = Field(default="", max_length=40)
    location: str = Field(default="", max_length=160)
    activities_societies: str = Field(default="")
    description: str = Field(default="")
    logo_url: str = Field(default="", max_length=500)
    sort_order: int = 0


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    institution: Optional[str] = Field(default=None, min_length=1, max_length=200)
    degree: Optional[str] = Field(default=None, max_length=160)
    field_of_study: Optional[str] = Field(default=None, max_length=160)
    start_date: Optional[str] = Field(default=None, max_length=40)
    end_date: Optional[str] = Field(default=None, max_length=40)
    is_current: Optional[bool] = None
    gpa: Optional[str] = Field(default=None, max_length=40)
    location: Optional[str] = Field(default=None, max_length=160)
    activities_societies: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = Field(default=None, max_length=500)
    sort_order: Optional[int] = None


class EducationResponse(EducationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ExperienceBase(BaseModel):
    title: str = Field(min_length=1, max_length=180)
    company: str = Field(min_length=1, max_length=180)
    employment_type: str = Field(default="Internship", max_length=60)
    location: str = Field(default="", max_length=160)
    location_type: str = Field(default="Hybrid", max_length=40)
    start_date: str = Field(default="", max_length=40)
    end_date: str = Field(default="", max_length=40)
    is_current: bool = False
    description: str = Field(default="")
    skills: list[str] = Field(default_factory=list)
    logo_url: str = Field(default="", max_length=500)
    image_url: str = Field(default="", max_length=500)
    sort_order: int = 0


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=180)
    company: Optional[str] = Field(default=None, min_length=1, max_length=180)
    employment_type: Optional[str] = Field(default=None, max_length=60)
    location: Optional[str] = Field(default=None, max_length=160)
    location_type: Optional[str] = Field(default=None, max_length=40)
    start_date: Optional[str] = Field(default=None, max_length=40)
    end_date: Optional[str] = Field(default=None, max_length=40)
    is_current: Optional[bool] = None
    description: Optional[str] = None
    skills: Optional[list[str]] = None
    logo_url: Optional[str] = Field(default=None, max_length=500)
    image_url: Optional[str] = Field(default=None, max_length=500)
    sort_order: Optional[int] = None


class ReorderRequest(BaseModel):
    ids: list[int] = Field(min_length=1)


class ExperienceResponse(ExperienceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class CertificationBase(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    issuing_organization: str = Field(min_length=1, max_length=180)
    issue_date: str = Field(default="", max_length=40)
    expiration_date: str = Field(default="", max_length=40)
    credential_id: str = Field(default="", max_length=120)
    credential_url: str = Field(default="", max_length=500)
    sort_order: int = 0


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    issuing_organization: Optional[str] = Field(default=None, min_length=1, max_length=180)
    issue_date: Optional[str] = Field(default=None, max_length=40)
    expiration_date: Optional[str] = Field(default=None, max_length=40)
    credential_id: Optional[str] = Field(default=None, max_length=120)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    sort_order: Optional[int] = None


class CertificationResponse(CertificationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class AchievementBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    issuer: str = Field(default="", max_length=180)
    date_label: str = Field(default="", max_length=60)
    description: str = Field(default="")
    link_url: str = Field(default="", max_length=500)
    sort_order: int = 0


class AchievementCreate(AchievementBase):
    pass


class AchievementUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    issuer: Optional[str] = Field(default=None, max_length=180)
    date_label: Optional[str] = Field(default=None, max_length=60)
    description: Optional[str] = None
    link_url: Optional[str] = Field(default=None, max_length=500)
    sort_order: Optional[int] = None


class AchievementResponse(AchievementBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
