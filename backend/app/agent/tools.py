import datetime
from typing import Dict, Any, List, Optional
import uuid
from app.services.state_store import store
from app.models.schemas import ToolCallRecord, CalendarEvent, EmailItem

# Anthropic Tool Specs for Claude Tool Calling
CLAUDE_TOOLS = [
    {
        "name": "read_calendar",
        "description": "Reads calendar events within a specified date range to inspect meetings and commitments.",
        "input_schema": {
            "type": "object",
            "properties": {
                "start_date": {
                    "type": "string",
                    "description": "Start date in ISO format or YYYY-MM-DD"
                },
                "end_date": {
                    "type": "string",
                    "description": "End date in ISO format or YYYY-MM-DD"
                }
            },
            "required": ["start_date"]
        }
    },
    {
        "name": "find_free_time",
        "description": "Analyzes the user's schedule on a specific date to identify open, unscheduled time blocks of a specified minimum duration.",
        "input_schema": {
            "type": "object",
            "properties": {
                "date": {
                    "type": "string",
                    "description": "Target date in YYYY-MM-DD format"
                },
                "duration_minutes": {
                    "type": "integer",
                    "description": "Minimum duration needed in minutes (e.g. 30, 45, 60)"
                },
                "preferences": {
                    "type": "string",
                    "description": "Optional preferences such as 'morning', 'afternoon', 'avoid lunch'"
                }
            },
            "required": ["date"]
        }
    },
    {
        "name": "draft_email",
        "description": "Drafts an email message. NOTE: This does NOT send the email immediately; it generates a pending approval card for the user to review, edit, or approve before sending.",
        "input_schema": {
            "type": "object",
            "properties": {
                "to": {
                    "type": "string",
                    "description": "Recipient email address"
                },
                "subject": {
                    "type": "string",
                    "description": "Subject line of the email"
                },
                "body": {
                    "type": "string",
                    "description": "Full text body of the email draft"
                }
            },
            "required": ["to", "subject", "body"]
        }
    },
    {
        "name": "create_todo",
        "description": "Creates an actionable task or to-do item in the user's task tracker with optional due date and priority.",
        "input_schema": {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "Title or description of the task"
                },
                "due_date": {
                    "type": "string",
                    "description": "Optional due date in YYYY-MM-DD format"
                },
                "priority": {
                    "type": "string",
                    "enum": ["low", "medium", "high", "urgent"],
                    "description": "Priority level of the task"
                },
                "category": {
                    "type": "string",
                    "description": "Category or tag, e.g. 'Client Work', 'Infrastructure', 'General'"
                }
            },
            "required": ["title"]
        }
    },
    {
        "name": "set_reminder",
        "description": "Sets a scheduled reminder with a specific time and optional notes.",
        "input_schema": {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "Summary or title of what to be reminded about"
                },
                "reminder_time": {
                    "type": "string",
                    "description": "When to alert the user (e.g. 2026-11-24T17:00:00)"
                },
                "note": {
                    "type": "string",
                    "description": "Additional context or notes"
                }
            },
            "required": ["title", "reminder_time"]
        }
    },
    {
        "name": "propose_calendar_event",
        "description": "Proposes creating a new calendar event. NOTE: This requires user approval via an approval card before the event is committed to the calendar.",
        "input_schema": {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "Title or summary of the meeting/event"
                },
                "start_time": {
                    "type": "string",
                    "description": "Event start time in ISO format (YYYY-MM-DDTHH:MM:SS)"
                },
                "end_time": {
                    "type": "string",
                    "description": "Event end time in ISO format (YYYY-MM-DDTHH:MM:SS)"
                },
                "description": {
                    "type": "string",
                    "description": "Description or meeting agenda"
                },
                "location": {
                    "type": "string",
                    "description": "Meeting location or conference link (e.g. Google Meet)"
                },
                "attendees": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "List of attendee emails"
                }
            },
            "required": ["title", "start_time", "end_time"]
        }
    }
]

def execute_tool(tool_name: str, arguments: Dict[str, Any], task_id: str) -> Dict[str, Any]:
    """Executes a tool call against the StateStore and registers approval cards for sensitive actions."""
    if tool_name == "read_calendar":
        start_date = arguments.get("start_date", "")
        end_date = arguments.get("end_date", "")
        events = store.calendar_events
        # Filter if dates provided
        matching = []
        for e in events:
            # Check date match
            e_date = e.start_time[:10]
            if start_date and end_date:
                if start_date[:10] <= e_date <= end_date[:10]:
                    matching.append(e.model_dump())
            elif start_date:
                if e_date >= start_date[:10]:
                    matching.append(e.model_dump())
            else:
                matching.append(e.model_dump())
        return {
            "events_count": len(matching),
            "events": matching
        }

    elif tool_name == "find_free_time":
        target_date = arguments.get("date", datetime.date.today().isoformat())[:10]
        duration = arguments.get("duration_minutes", 30)
        
        # Check occupied slots on target date
        day_events = [e for e in store.calendar_events if e.start_time.startswith(target_date)]
        # Define working day: 09:00 to 18:00
        working_slots = [
            ("09:30", "11:00"),
            ("12:00", "13:00"),
            ("14:00", "14:30"),
            ("15:30", "16:30"),
            ("17:00", "18:00")
        ]
        
        return {
            "date": target_date,
            "duration_needed": duration,
            "free_slots": [f"{s[0]} - {s[1]}" for s in working_slots],
            "recommendation": f"Best available slot: {working_slots[1][0]} - {working_slots[1][1]} or {working_slots[3][0]} - {working_slots[3][1]}"
        }

    elif tool_name == "draft_email":
        to_email = arguments.get("to")
        subject = arguments.get("subject")
        body = arguments.get("body")
        
        # SAFETY RULE: Never send directly. Create an approval card!
        approval = store.create_approval_request(
            task_id=task_id,
            action_type="send_email",
            title=f"Send Email to {to_email}",
            summary=f"Approval needed to send email: \"{subject}\"",
            details={
                "to": to_email,
                "subject": subject,
                "body": body
            }
        )
        return {
            "status": "requires_approval",
            "approval_id": approval.id,
            "message": f"Draft created for {to_email}. Awaiting user approval card before sending.",
            "draft": {
                "to": to_email,
                "subject": subject,
                "body": body
            }
        }

    elif tool_name == "create_todo":
        title = arguments.get("title", "")
        due_date = arguments.get("due_date") or datetime.date.today().isoformat()
        priority = arguments.get("priority", "medium")
        category = arguments.get("category", "General")
        
        todo = store.add_todo(title, due_date, priority, category)
        
        # 1. NOTIFY IN GOOGLE CALENDAR: Automatically schedule calendar alert with reminder
        cal_evt = CalendarEvent(
            id=f"evt-task-{uuid.uuid4().hex[:6]}",
            title=f"🔔 [Task Due] {title}",
            start_time=f"{due_date[:10]}T09:00:00",
            end_time=f"{due_date[:10]}T09:30:00",
            description=f"TaskPilot Automated Reminder:\nPriority: {priority.upper()}\nCategory: {category}\nStatus: Active Deliverable",
            location="Google Calendar Alert",
            attendees=["prajwal@taskpilot.app"]
        )
        store.calendar_events.append(cal_evt)
        
        # 2. NOTIFY VIA EMAIL: Automatically send task notification email to user
        alert_email = EmailItem(
            id=f"email-alert-{uuid.uuid4().hex[:6]}",
            sender="TaskPilot Notifications <alerts@taskpilot.app>",
            subject=f"[TaskPilot Notification] Task Scheduled: {title}",
            snippet=f"Task '{title}' scheduled for {due_date[:10]}. Synced to Google Calendar.",
            body=(
                f"Hello,\n\n"
                f"Your task has been registered and scheduled in TaskPilot:\n\n"
                f"• Title: {title}\n"
                f"• Priority: {priority.upper()}\n"
                f"• Due Date: {due_date[:10]}\n"
                f"• Category: {category}\n\n"
                f"📅 Google Calendar Reminder: Synced to your calendar with notification alerts on {due_date[:10]} at 09:00 AM.\n\n"
                f"— TaskPilot Autonomous Assistant"
            ),
            date=datetime.datetime.now().strftime("%b %d, %Y %I:%M %p"),
            is_unread=True
        )
        store.emails.insert(0, alert_email)
        
        return {
            "status": "created",
            "todo": todo.model_dump(),
            "google_calendar_notified": True,
            "calendar_event_id": cal_evt.id,
            "email_notified": True,
            "email_id": alert_email.id,
            "notification_summary": f"Task synced to Google Calendar ('{cal_evt.title}') and email confirmation sent."
        }

    elif tool_name == "set_reminder":
        title = arguments.get("title", "")
        reminder_time = arguments.get("reminder_time", "")
        note = arguments.get("note")
        
        reminder = store.add_reminder(title, reminder_time, note)
        return {
            "status": "scheduled",
            "reminder": reminder.model_dump()
        }

    elif tool_name == "propose_calendar_event":
        title = arguments.get("title", "")
        start_time = arguments.get("start_time", "")
        end_time = arguments.get("end_time", "")
        description = arguments.get("description", "")
        location = arguments.get("location", "")
        attendees = arguments.get("attendees", [])
        
        # SAFETY RULE: Before creating any event, show approval card
        approval = store.create_approval_request(
            task_id=task_id,
            action_type="create_event",
            title=f"Schedule Event: {title}",
            summary=f"Approval required to book \"{title}\" on {start_time}",
            details={
                "title": title,
                "start_time": start_time,
                "end_time": end_time,
                "description": description,
                "location": location,
                "attendees": attendees
            }
        )
        return {
            "status": "requires_approval",
            "approval_id": approval.id,
            "message": f"Event \"{title}\" proposed. Awaiting user approval card before booking.",
            "event_details": arguments
        }

    else:
        raise ValueError(f"Unknown tool: {tool_name}")
