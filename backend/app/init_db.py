"""Initialize database tables and seed starter data.

Usage:
    python -m app.init_db          # Safe create missing tables, add new columns, seed empty tables
    python -m app.init_db --reset  # Drop & recreate ALL tables, then seed fresh data
"""

import sys

from app.database import Base, SessionLocal, engine
from app.main import ensure_schema_columns
from app.seed import seed_database


def main() -> None:
    if "--reset" in sys.argv:
        print("Dropping existing tables...")
        Base.metadata.drop_all(bind=engine)

    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    ensure_schema_columns()
    with SessionLocal() as db:
        seed_database(db)
    print("Done! Database tables and starter data are ready.")


if __name__ == "__main__":
    main()
