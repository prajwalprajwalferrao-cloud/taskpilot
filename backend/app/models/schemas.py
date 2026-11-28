from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field
import datetime

class Step(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    status: Literal["pending", "in_progress", "done", "failed"] = "pending"
    started_at: Optional[str] = None
    completed_at: Optional[str] = None

class ApprovalRequest(BaseModel):
    id: str
    task_id: str
    action_type: Literal["send_email", "create_event", "delete_event", "delete_task"]
    title: str
    summary: str
    details: Dict[str, Any]
    status: Literal["pending", "approved", "edited", "rejected"] = "pending"
    created_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())
    resolved_at: Optional[str] = None

class ApprovalAction(BaseModel):
    action: Literal["approve", "edit", "reject"]
    edited_details: Optional[Dict[str, Any]] = None

class ToolCallRecord(BaseModel):
    tool_name: str
    arguments: Dict[str, Any]
    result: Optional[Any] = None
    status: Literal["success", "pending_approval", "error"] = "success"
    error: Optional[str] = None

class Attachment(BaseModel):
    id: str
    name: str
    type: Literal["image", "file"] = "file"
    mime_type: Optional[str] = None
    size: Optional[int] = None
    url: Optional[str] = None

class Message(BaseModel):
    id: str
    sender: Literal["user", "agent", "system"]
    content: str
    timestamp: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())
    task_id: Optional[str] = None
    steps: List[Step] = []
    approval: Optional[ApprovalRequest] = None
    tool_calls: List[ToolCallRecord] = []
    attachments: List[Attachment] = []

class TaskItem(BaseModel):
    id: str
    goal: str
    status: Literal["pending", "running", "completed", "failed", "needs_approval"] = "pending"
    progress: int = 0
    steps: List[Step] = []
    created_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())
    completed_at: Optional[str] = None
    approvals: List[ApprovalRequest] = []
    result_summary: Optional[str] = None

class CalendarEvent(BaseModel):
    id: str
    title: str
    start_time: str
    end_time: str
    description: Optional[str] = ""
    location: Optional[str] = ""
    attendees: List[str] = []

class EmailItem(BaseModel):
    id: str
    sender: str
    subject: str
    snippet: str
    body: str
    date: str
    is_unread: bool = True

class TodoItem(BaseModel):
    id: str
    title: str
    due_date: Optional[str] = None
    priority: Literal["low", "medium", "high", "urgent"] = "medium"
    category: Optional[str] = "General"
    completed: bool = False
    created_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())

class ReminderItem(BaseModel):
    id: str
    title: str
    reminder_time: str
    note: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())

class ChatRequest(BaseModel):
    message: str
    task_id: Optional[str] = None
    conversation_id: Optional[str] = "default"
    attachments: Optional[List[Attachment]] = []

class MorningSummaryResponse(BaseModel):
    date: str
    greeting: str
    schedule_summary: str
    unread_emails_count: int
    urgent_emails: List[EmailItem]
    todays_events: List[CalendarEvent]
    suggested_actions: List[str]
    free_slots: List[str]
