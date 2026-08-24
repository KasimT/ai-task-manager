# models.py — Database table definitions
#
# Each class here represents one table in the SQLite database.
# SQLAlchemy reads these class definitions and creates the actual
# table columns for us — we never have to write SQL manually.

from sqlalchemy import Boolean, Column, Integer, String, DateTime
from sqlalchemy.sql import func
from database import Base


class Task(Base):
    __tablename__ = "tasks"

    # Integer primary key — SQLite auto-increments this for every new row
    id          = Column(Integer, primary_key=True, index=True)

    # Task content
    title       = Column(String,  nullable=False)           # required
    description = Column(String,  nullable=True)            # optional
    priority    = Column(String,  nullable=False, default="medium")  # low | medium | high
    due_date    = Column(String,  nullable=True)            # "YYYY-MM-DD", optional

    # Status — False means not done, True means done
    completed   = Column(Boolean, nullable=False, default=False)

    # Set automatically by the database when the row is inserted
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
