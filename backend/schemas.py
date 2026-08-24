# schemas.py — Data shapes for API requests and responses
#
# Pydantic schemas do two things:
#   1. Describe what data looks like (fields and types)
#   2. Validate incoming data automatically — if something is wrong,
#      FastAPI returns a clear 422 error before our code even runs.

from pydantic import BaseModel, field_validator
from datetime import datetime
from typing import Literal, Optional, List


# Using Literal means Pydantic will ONLY accept these exact three strings.
# Anything else (e.g. "urgent") will be rejected with a helpful error message.
Priority = Literal["low", "medium", "high"]


class TaskCreate(BaseModel):
    """
    Shape of the data the frontend sends when creating a task.
    Fields without a default value are required.
    Fields with = None or = False are optional.
    """
    title:       str
    description: Optional[str] = None
    priority:    Priority = "medium"
    due_date:    Optional[str] = None   # expected format: "YYYY-MM-DD"
    completed:   bool = False

    @field_validator("title")
    @classmethod
    def title_must_not_be_empty(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Title cannot be empty.")
        return value.strip()


class TaskUpdate(BaseModel):
    """
    Shape of the data sent when editing a task's content.
    PUT replaces title, description, priority, and due_date.
    completed and created_at are not touched.
    """
    title:       str
    description: Optional[str] = None
    priority:    Priority = "medium"
    due_date:    Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_empty(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Title cannot be empty.")
        return value.strip()


class TaskPatch(BaseModel):
    """
    Shape of the data sent when toggling a task's completion status.
    Only the completed field is accepted here.
    """
    completed: bool


class TaskResponse(BaseModel):
    """
    Shape of the data the backend sends back after any operation.
    This is what the frontend receives as JSON.
    """
    id:          int
    title:       str
    description: Optional[str]
    priority:    Priority
    due_date:    Optional[str]
    completed:   bool
    created_at:  datetime

    class Config:
        # Allows Pydantic to read data directly from a SQLAlchemy model object
        # instead of requiring a plain dictionary
        from_attributes = True


# ── AI Plan schemas ──────────────────────────────────────────────────────────

class AIPlanStep(BaseModel):
    """One actionable step in the AI-generated plan."""
    step:               int
    title:              str
    description:        str
    estimated_minutes:  int
    priority:           str   # "High" | "Medium" | "Low"


class AIPlanResponse(BaseModel):
    """
    The full AI-generated plan returned to the frontend.
    Mirrors the JSON structure the AI is prompted to produce.
    """
    objective:            str
    steps:                List[AIPlanStep]
    prerequisites:        List[str]
    tips:                 List[str]
    completion_checklist: List[str]
