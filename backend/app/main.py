import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.routers import activities, auth, profile, profile_sections, projects
from app.seed import seed_database

logger = logging.getLogger("portfolio")
settings = get_settings()


def ensure_schema_columns() -> None:
    """Safely add newer columns to existing tables without dropping user data."""
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())
    migrations = [
        ("activities", "image_url", "VARCHAR(500) DEFAULT ''"),
        ("activities", "view_count", "INTEGER NOT NULL DEFAULT 0"),
        ("projects", "view_count", "INTEGER NOT NULL DEFAULT 0"),
        ("projects", "links", "JSON DEFAULT '[]'"),
        ("projects", "gallery", "JSON DEFAULT '[]'"),
        ("educations", "logo_url", "VARCHAR(500) DEFAULT ''"),
        ("experiences", "logo_url", "VARCHAR(500) DEFAULT ''"),
        ("experiences", "image_url", "VARCHAR(500) DEFAULT ''"),
        ("profiles", "banner_url", "VARCHAR(500) DEFAULT ''"),
    ]
    for table, column, col_type in migrations:
        if table in tables:
            cols = {col["name"] for col in inspector.get_columns(table)}
            if column not in cols:
                with engine.begin() as conn:
                    conn.execute(
                        text(f"ALTER TABLE {table} ADD COLUMN {column} {col_type}")
                    )


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        Base.metadata.create_all(bind=engine)
        ensure_schema_columns()
        if settings.seed_data:
            with SessionLocal() as db:
                seed_database(db)
        logger.info("Database ready and verified.")
    except Exception as exc:  # pragma: no cover
        logger.warning(
            "Database initialization skipped/failed at startup: %s. "
            "Check DATABASE_URL and ensure PostgreSQL is running.",
            exc,
        )
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="REST API for Aqil Alqadri personal portfolio, profile, projects, and activities.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(profile_sections.router)
app.include_router(projects.router)
app.include_router(activities.router)

# Ensure uploads directories exist and serve uploaded images
uploads_path = Path(settings.upload_dir)
for sub in ("activities", "projects", "avatars", "logos", "banners", "experiences"):
    (uploads_path / sub).mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=uploads_path), name="uploads")


@app.get("/api/health", tags=["Health"])
def health_check():
    db_status = "ok"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as exc:
        db_status = f"error: {exc.__class__.__name__}"
        return JSONResponse(
            status_code=503,
            content={"status": "degraded", "database": db_status},
        )
    return {"status": "ok", "database": db_status, "service": settings.app_name}


# Serve built React/Vite SPA when deployed as a single service (e.g. on Railway)
static_path = Path(settings.static_dir)
if static_path.is_dir() and (static_path / "index.html").is_file():
    assets_dir = static_path / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path.startswith("uploads/"):
            return JSONResponse(status_code=404, content={"detail": "Not Found"})
        resolved_root = static_path.resolve()
        candidate = (resolved_root / full_path).resolve()
        if candidate.is_file() and candidate.is_relative_to(resolved_root):
            return FileResponse(candidate)
        return FileResponse(resolved_root / "index.html")
else:
    @app.get("/", tags=["Root"])
    def root():
        return {
            "message": "Portfolio API is running!",
            "docs": "/docs",
            "health": "/api/health",
        }
