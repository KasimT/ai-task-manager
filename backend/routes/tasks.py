# routes/tasks.py — Task API endpoints

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database import get_db
from models import Task
from schemas import TaskCreate, TaskPatch, TaskUpdate, TaskResponse
from typing import List

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=List[TaskResponse])
def get_tasks(db: Session = Depends(get_db)):
    """
    GET /tasks — Return all tasks from the database, newest first.
    """
    tasks = db.query(Task).order_by(desc(Task.created_at)).all()
    return tasks


@router.post("/", response_model=TaskResponse, status_code=201)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    """
    POST /tasks — Create a new task and store it in the database.
    """
    db_task = Task(
        title=task.title,
        description=task.description,
        priority=task.priority,
        due_date=task.due_date,
        completed=task.completed,
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


@router.put("/{task_id}", response_model=TaskResponse)
def edit_task(task_id: int, data: TaskUpdate, db: Session = Depends(get_db)):
    """
    PUT /tasks/{task_id} — Replace a task's editable fields.

    1. Look up the task by its id. Return 404 if it doesn't exist.
    2. Update title, description, priority, and due_date.
       completed and created_at are intentionally left unchanged.
    3. Commit and return the updated task.
    """
    db_task = db.query(Task).filter(Task.id == task_id).first()

    if db_task is None:
        raise HTTPException(status_code=404, detail=f"Task {task_id} not found.")

    db_task.title       = data.title
    db_task.description = data.description
    db_task.priority    = data.priority
    db_task.due_date    = data.due_date

    db.commit()
    db.refresh(db_task)
    return db_task


@router.patch("/{task_id}", response_model=TaskResponse)
def toggle_task(task_id: int, patch: TaskPatch, db: Session = Depends(get_db)):
    """
    PATCH /tasks/{task_id} — Toggle a task's completed status.

    1. Look up the task by its id. Return 404 if it doesn't exist.
    2. Update only the completed field.
    3. Commit and return the updated task.
    """
    db_task = db.query(Task).filter(Task.id == task_id).first()

    if db_task is None:
        raise HTTPException(status_code=404, detail=f"Task {task_id} not found.")

    db_task.completed = patch.completed
    db.commit()
    db.refresh(db_task)
    return db_task


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    """
    DELETE /tasks/{task_id} — Permanently delete a task.

    1. Look up the task by its id. Return 404 if it doesn't exist.
    2. Delete it from the database.
    3. Return 204 No Content.
    """
    db_task = db.query(Task).filter(Task.id == task_id).first()

    if db_task is None:
        raise HTTPException(status_code=404, detail=f"Task {task_id} not found.")

    db.delete(db_task)
    db.commit()
    return Response(status_code=204)
