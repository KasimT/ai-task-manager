# database.py — SQLite connection setup
# Sets up the database engine and session factory that the rest of the app uses.

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# The database will be stored in a file called tasks.db in the backend folder
DATABASE_URL = "sqlite:///./tasks.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # Required for SQLite with FastAPI
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# All database models will inherit from this Base class
Base = declarative_base()


# Dependency — used in route functions to get a database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
