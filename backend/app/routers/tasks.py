from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import TaskItem, TodoItem
from app.services.state_store import store
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

class TodoCreatePayload(BaseModel):
    title: str
    due_date: Optional[str] = None
    priority: Optional[str] = "medium"
    category: Optional[str] = "General"

@router.get("", response_model=List[TaskItem])
def get_all_tasks():
    return store.get_all_tasks()

@router.get("/{task_id}", response_model=TaskItem)
def get_task_details(task_id: str):
    task = store.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.get("/todos/list", response_model=List[TodoItem])
def get_todos():
    return store.todos

@router.post("/todos/create", response_model=TodoItem)
def create_todo(payload: TodoCreatePayload):
    if not payload.title or not payload.title.strip():
        raise HTTPException(status_code=400, detail="Title cannot be empty")
    return store.add_todo(
        title=payload.title.strip(),
        due_date=payload.due_date,
        priority=payload.priority or "medium",
        category=payload.category or "General"
    )

@router.patch("/todos/{todo_id}/toggle", response_model=TodoItem)
def toggle_todo(todo_id: str):
    for t in store.todos:
        if t.id == todo_id:
            t.completed = not t.completed
            return t
    raise HTTPException(status_code=404, detail="Todo not found")

@router.delete("/todos/{todo_id}")
def delete_todo(todo_id: str):
    initial_len = len(store.todos)
    store.todos = [t for t in store.todos if t.id != todo_id]
    if len(store.todos) == initial_len:
        raise HTTPException(status_code=404, detail="Todo not found")
    return {"status": "deleted", "id": todo_id}
