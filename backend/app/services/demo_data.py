import datetime
from typing import List
from app.models.schemas import CalendarEvent, EmailItem, TodoItem, ReminderItem

def get_demo_calendar_events() -> List[CalendarEvent]:
    today = datetime.date.today()
    
    def dt_str(days_offset: int, hour: int, minute: int) -> str:
        d = today + datetime.timedelta(days=days_offset)
        return datetime.datetime(d.year, d.month, d.day, hour, minute).isoformat()
    
    return [
        CalendarEvent(
            id="evt-1",
            title="Daily Standup & Sprint Sync",
            start_time=dt_str(0, 9, 0),
            end_time=dt_str(0, 9, 30),
            description="Discuss blockers, daily deliverables, and sprint burndown chart.",
            location="Google Meet (meet.google.com/xyz-task)",
            attendees=["prajwal@taskpilot.app", "sarah@acmecorp.com", "dev-team@taskpilot.app"]
        ),
        CalendarEvent(
            id="evt-2",
            title="Product Architecture Review",
            start_time=dt_str(0, 11, 0),
            end_time=dt_str(0, 12, 0),
            description="Review modular agent orchestrator and streaming tool calling design.",
            location="Conference Room Atlas",
            attendees=["prajwal@taskpilot.app", "architect@company.com", "lead-eng@company.com"]
        ),
        CalendarEvent(
            id="evt-3",
            title="Lunch & Wellness Break",
            start_time=dt_str(0, 13, 0),
            end_time=dt_str(0, 14, 0),
            description="Recharge and lunch.",
            location="Cafeteria",
            attendees=[]
        ),
        CalendarEvent(
            id="evt-4",
            title="Client Strategy Call: Acme Corp",
            start_time=dt_str(0, 14, 30),
            end_time=dt_str(0, 15, 30),
            description="Walk through Q4 delivery roadmap and API tool approval guardrails.",
            location="Zoom Meeting ID: 892 341 098",
            attendees=["prajwal@taskpilot.app", "sarah.jenkins@acmecorp.com", "vp-eng@acmecorp.com"]
        ),
        CalendarEvent(
            id="evt-5",
            title="1:1 with Engineering Lead",
            start_time=dt_str(0, 16, 30),
            end_time=dt_str(0, 17, 0),
            description="Quarterly performance review and personal development goals.",
            location="Huddle Room 4B",
            attendees=["prajwal@taskpilot.app", "engineering.lead@company.com"]
        ),
        CalendarEvent(
            id="evt-6",
            title="Deep Focus: Backend Agent Implementation",
            start_time=dt_str(1, 10, 0),
            end_time=dt_str(1, 12, 30),
            description="Uninterrupted coding block for Claude tool integrations.",
            location="Personal Desk",
            attendees=["prajwal@taskpilot.app"]
        ),
        CalendarEvent(
            id="evt-7",
            title="Team Design Critique",
            start_time=dt_str(1, 15, 0),
            end_time=dt_str(1, 16, 0),
            description="Review Tailwind glassmorphism UI and responsive layouts.",
            location="Figma Jam Room",
            attendees=["prajwal@taskpilot.app", "designer@taskpilot.app"]
        ),
        CalendarEvent(
            id="evt-8",
            title="Executive Strategy Briefing",
            start_time=dt_str(2, 14, 0),
            end_time=dt_str(2, 15, 0),
            description="Present TaskPilot AI agent autonomous capabilities and ROI.",
            location="Executive Boardroom",
            attendees=["prajwal@taskpilot.app", "ceo@company.com", "cto@company.com"]
        ),
    ]

def get_demo_emails() -> List[EmailItem]:
    today_str = datetime.date.today().strftime("%b %d, %Y")
    yesterday_str = (datetime.date.today() - datetime.timedelta(days=1)).strftime("%b %d, %Y")
    
    return [
        EmailItem(
            id="email-1",
            sender="Sarah Jenkins <sarah.jenkins@acmecorp.com>",
            subject="Urgent: Project timeline signoff for Q4",
            snippet="Could you please review the attached revised timeline before 3 PM today?",
            body="Hi Prajwal,\n\nHope your morning is going well! Could you please review the attached revised timeline before 3 PM today? We need the final signoff from your side to unblock the design and QA teams for the upcoming sprint.\n\nLet me know if you need any adjustments on the milestones.\n\nBest regards,\nSarah Jenkins\nPrincipal Project Director, Acme Corp",
            date=f"{today_str} 08:15 AM",
            is_unread=True
        ),
        EmailItem(
            id="email-2",
            sender="Emily Chen <emily.chen@venturepartners.com>",
            subject="Follow up on TaskPilot demo & intro to portfolio",
            snippet="Really enjoyed the demo yesterday! Can you send over a summary deck?",
            body="Hi Prajwal,\n\nIt was fantastic seeing the live demo of TaskPilot yesterday. The human-in-the-loop approval workflow and calendar automation are exactly what modern teams are looking for.\n\nCan you send over the summary deck and your availability for a partner sync next week?\n\nWarmly,\nEmily Chen\nPartner, Horizon Ventures",
            date=f"{today_str} 07:45 AM",
            is_unread=True
        ),
        EmailItem(
            id="email-3",
            sender="Cloud Security Ops <alerts@cloudmon.net>",
            subject="[Action Required] Wildcard SSL Certificate Renewal Notice",
            snippet="Wildcard SSL certificate for *.taskpilot.app expires in 3 days.",
            body="Hello Admin,\n\nThis is an automated notification that the wildcard SSL certificate for *.taskpilot.app will expire in 3 days on Nov 27.\n\nPlease verify that auto-renewal via DNS-01 challenge is confirmed on Cloudflare, or trigger manual re-issue via the dashboard.\n\nRegards,\nCloud Operations Bot",
            date=f"{today_str} 06:30 AM",
            is_unread=True
        ),
        EmailItem(
            id="email-4",
            sender="Alex Rivera <alex.r@techcorp.io>",
            subject="Rescheduling Wednesday sync",
            snippet="Hey, can we move our sync on Wednesday to afternoon?",
            body="Hey Prajwal,\n\nSomething came up on Wednesday morning. Can we push our catch-up to Wednesday afternoon? What free slots do you have after 2 PM?\n\nCheers,\nAlex",
            date=f"{yesterday_str} 05:20 PM",
            is_unread=True
        ),
        EmailItem(
            id="email-5",
            sender="People & Culture <people@taskpilot.app>",
            subject="Annual Open Enrollment closes this Friday",
            snippet="Reminder: Open enrollment for health benefits and 401(k) matches closes on Friday at 5 PM.",
            body="Team,\n\nA gentle reminder that the annual benefits election portal closes this Friday at 5:00 PM. If you haven't reviewed your health plan or FSA allocations, please log into Gusto before the deadline.\n\nBest,\nPeople Ops",
            date=f"{yesterday_str} 02:00 PM",
            is_unread=False
        )
    ]

def get_demo_todos() -> List[TodoItem]:
    today = datetime.date.today()
    return [
        TodoItem(
            id="todo-1",
            title="Review Acme Corp Q4 revised project timeline",
            due_date=today.isoformat(),
            priority="high",
            category="Client Work",
            completed=False
        ),
        TodoItem(
            id="todo-2",
            title="Send summary pitch deck to Emily Chen @ Horizon Ventures",
            due_date=(today + datetime.timedelta(days=1)).isoformat(),
            priority="medium",
            category="Fundraising",
            completed=False
        ),
        TodoItem(
            id="todo-3",
            title="Verify SSL certificate auto-renewal in Cloudflare",
            due_date=(today + datetime.timedelta(days=2)).isoformat(),
            priority="urgent",
            category="Infrastructure",
            completed=False
        ),
        TodoItem(
            id="todo-4",
            title="Finalize TaskPilot responsive glassmorphism UI components",
            due_date=today.isoformat(),
            priority="high",
            category="Development",
            completed=True
        )
    ]

def get_demo_reminders() -> List[ReminderItem]:
    today = datetime.date.today()
    return [
        ReminderItem(
            id="rem-1",
            title="Send follow-up notes after 1:1 engineering review",
            reminder_time=f"{today.isoformat()}T17:15:00",
            note="Include discussion on agent safety guardrails and action approval logs."
        ),
        ReminderItem(
            id="rem-2",
            title="Prep slides for Executive Strategy Briefing",
            reminder_time=f"{(today + datetime.timedelta(days=2)).isoformat()}T10:00:00",
            note="Include live benchmark data and user acceptance rate."
        )
    ]
