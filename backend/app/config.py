from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent


def normalize_database_url(url: str) -> str:
    """Normalize Postgres URLs (e.g. from Railway) to SQLAlchemy psycopg v3 format."""
    cleaned = url.strip()
    if cleaned.startswith("postgres://"):
        return cleaned.replace("postgres://", "postgresql+psycopg://", 1)
    if cleaned.startswith("postgresql://") and "+psycopg" not in cleaned:
        return cleaned.replace("postgresql://", "postgresql+psycopg://", 1)
    return cleaned


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(str(BACKEND_DIR / ".env"), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Aqil Alqadri Portfolio API"
    environment: str = "development"

    # Loaded strictly from backend/.env (local) or platform environment variables (Railway).
    database_url: str = ""
    jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 720

    admin_email: str = ""
    admin_password: str = ""
    admin_name: str = "Aqil Alqadri"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    seed_data: bool = True
    static_dir: str = str(PROJECT_ROOT / "frontend" / "dist")
    upload_dir: str = str(BACKEND_DIR / "uploads")

    @property
    def sqlalchemy_database_url(self) -> str:
        return normalize_database_url(self.database_url)

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
