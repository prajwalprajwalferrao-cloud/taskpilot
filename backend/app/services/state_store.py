import datetime
import uuid
from typing import Dict, List, Optional, Any
from app.models.schemas import (
    TaskItem, Message, CalendarEvent, EmailItem, TodoItem,
    ReminderItem, ApprovalRequest, Step, ToolCallRecord
)
from app.services.demo_data import (
    get_demo_calendar_events, get_demo_emails,
    get_demo_todos, get_demo_reminders
)

class StateStore:
    def __init__(self):
        self.tasks: Dict[str, TaskItem] = {}
        self.messages: List[Message] = []
        self.calendar_events: List[CalendarEvent] = []
        self.emails: List[EmailItem] = []
        self.todos: List[TodoItem] = []
        self.reminders: List[ReminderItem] = []
        self.approvals: Dict[str, ApprovalRequest] = {}
        self.google_tokens: Optional[Dict[str, Any]] = None
        self.seed_demo_data()

    def seed_demo_data(self):
        self.calendar_events = get_demo_calendar_events()
        self.emails = get_demo_emails()
        self.todos = get_demo_todos()
        self.reminders = get_demo_reminders()
        
        # Seed an initial welcome message
        if not self.messages:
            welcome_msg = Message(
                id="msg-welcome",
                sender="agent",
                content="Hello Prajwal! I am **TaskPilot**, your AI task automation agent.\n\nI can help you coordinate your day, manage your calendar, draft emails, organize todos, and run a **Morning Briefing**. Any sensitive action (like sending an email or booking a calendar event) requires your explicit approval first.\n\nTry one of the quick actions above, or simply ask: *\"Plan my week\"* or *\"Summarize my morning emails\"*.",
                timestamp=datetime.datetime.now().isoformat(),
                steps=[]
            )
            self.messages.append(welcome_msg)
        
        # Seed an initial sample historical task
        past_task = TaskItem(
            id="task-init-001",
            goal="Weekly sprint alignment and priority sync",
            status="completed",
            progress=100,
            steps=[
                Step(id="st-1", title="Analyze calendar commitments", status="done", description="Scanned 8 events across the current week"),
                Step(id="st-2", title="Extract action items from unread emails", status="done", description="Identified urgent timeline signoff request from Acme Corp"),
                Step(id="st-3", title="Prioritize focus blocks", status="done", description="Scheduled 2.5 hr Deep Focus block for backend agent coding")
            ],
            created_at=(datetime.datetime.now() - datetime.timedelta(hours=3)).isoformat(),
            completed_at=(datetime.datetime.now() - datetime.timedelta(hours=2, minutes=58)).isoformat(),
            result_summary="Identified 3 priority work streams, blocked focus time on Tuesday morning, and drafted follow-up todo items."
        )
        self.tasks[past_task.id] = past_task

    def add_message(self, message: Message) -> Message:
        self.messages.append(message)
        return message

    def get_messages(self) -> List[Message]:
        return self.messages

    def create_task(self, goal: str) -> TaskItem:
        task_id = f"task-{uuid.uuid4().hex[:8]}"
        task = TaskItem(
            id=task_id,
            goal=goal,
            status="running",
            progress=5,
            steps=[]
        )
        self.tasks[task_id] = task
        return task

    def get_task(self, task_id: str) -> Optional[TaskItem]:
        return self.tasks.get(task_id)

    def get_all_tasks(self) -> List[TaskItem]:
        return list(sorted(self.tasks.values(), key=lambda t: t.created_at, reverse=True))

    def update_task_progress(self, task_id: str, progress: int, status: Optional[str] = None):
        if task_id in self.tasks:
            self.tasks[task_id].progress = progress
            if status:
                self.tasks[task_id].status = status
            if status in ("completed", "failed"):
                self.tasks[task_id].completed_at = datetime.datetime.now().isoformat()

    def create_approval_request(
        self,
        task_id: str,
        action_type: str,
        title: str,
        summary: str,
        details: Dict[str, Any]
    ) -> ApprovalRequest:
        approval_id = f"appr-{uuid.uuid4().hex[:8]}"
        req = ApprovalRequest(
            id=approval_id,
            task_id=task_id,
            action_type=action_type,
            title=title,
            summary=summary,
            details=details,
            status="pending"
        )
        self.approvals[approval_id] = req
        if task_id in self.tasks:
            self.tasks[task_id].approvals.append(req)
            self.tasks[task_id].status = "needs_approval"
        return req

    def resolve_approval(
        self,
        approval_id: str,
        action: str,
        edited_details: Optional[Dict[str, Any]] = None
    ) -> Optional[ApprovalRequest]:
        req = self.approvals.get(approval_id)
        if not req:
            return None
        
        req.resolved_at = datetime.datetime.now().isoformat()
        if action == "approve":
            req.status = "approved"
        elif action == "edit":
            req.status = "edited"
            if edited_details:
                req.details.update(edited_details)
        elif action == "reject":
            req.status = "rejected"
        
        # If approved or edited, execute the pending side-effect!
        if req.status in ("approved", "edited"):
            self._execute_approved_action(req)
        
        # Update associated task
        if req.task_id in self.tasks:
            task = self.tasks[req.task_id]
            all_resolved = all(a.status != "pending" for a in task.approvals)
            if all_resolved:
                task.status = "completed"
                task.progress = 100
                task.completed_at = datetime.datetime.now().isoformat()
                
        return req

    def _execute_approved_action(self, req: ApprovalRequest):
        now_str = datetime.datetime.now().isoformat()
        if req.action_type == "send_email":
            # Add to outgoing sent emails representation / update state
            details = req.details
            sent_email = EmailItem(
                id=f"email-sent-{uuid.uuid4().hex[:6]}",
                sender="Prajwal Ferrao <me@taskpilot.app>",
                subject=details.get("subject", "No subject"),
                snippet=details.get("body", "")[:80],
                body=details.get("body", ""),
                date=datetime.datetime.now().strftime("%b %d, %Y %I:%M %p"),
                is_unread=False
            )
            self.emails.insert(0, sent_email)
        elif req.action_type == "create_event":
            details = req.details
            try:
                from app.services.google_service import google_service
                if google_service.is_connected():
                    google_service.create_live_calendar_event(
                        title=details.get("title", "New Event"),
                        start_time=details.get("start_time", now_str),
                        end_time=details.get("end_time", now_str),
                        description=details.get("description", ""),
                        location=details.get("location", ""),
                        attendees=details.get("attendees", [])
                    )
            except Exception as e:
                print(f"[StateStore] Live Google Calendar insert failed: {e}")

            new_event = CalendarEvent(
                id=f"evt-{uuid.uuid4().hex[:6]}",
                title=details.get("title", "New Event"),
                start_time=details.get("start_time", now_str),
                end_time=details.get("end_time", now_str),
                description=details.get("description", ""),
                location=details.get("location", ""),
                attendees=details.get("attendees", [])
            )
            self.calendar_events.append(new_event)
        elif req.action_type == "delete_event":
            evt_id = req.details.get("event_id")
            self.calendar_events = [e for e in self.calendar_events if e.id != evt_id]
        elif req.action_type == "delete_task":
            tid = req.details.get("task_id")
            self.todos = [t for t in self.todos if t.id != tid]

    def add_todo(self, title: str, due_date: Optional[str] = None, priority: str = "medium", category: str = "General") -> TodoItem:
        todo = TodoItem(
            id=f"todo-{uuid.uuid4().hex[:6]}",
            title=title,
            due_date=due_date,
            priority=priority if priority in ("low", "medium", "high", "urgent") else "medium",
            category=category,
            completed=False
        )
        self.todos.append(todo)
        return todo

    def add_reminder(self, title: str, reminder_time: str, note: Optional[str] = None) -> ReminderItem:
        reminder = ReminderItem(
            id=f"rem-{uuid.uuid4().hex[:6]}",
            title=title,
            reminder_time=reminder_time,
            note=note
        )
        self.reminders.append(reminder)
        return reminder

store = StateStore()
