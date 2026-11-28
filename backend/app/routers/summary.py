import datetime
from fastapi import APIRouter
from typing import List
from app.models.schemas import MorningSummaryResponse, EmailItem
from app.services.state_store import store

router = APIRouter(prefix="/api/summary", tags=["summary"])

@router.get("/morning", response_model=MorningSummaryResponse)
def get_morning_summary():
    today = datetime.date.today()
    today_str = today.isoformat()
    
    # Filter today's calendar events
    todays_events = [e for e in store.calendar_events if e.start_time.startswith(today_str)]
    # Filter unread emails
    unread_emails = [e for e in store.emails if e.is_unread]
    
    # Dynamic greeting
    current_hour = datetime.datetime.now().hour
    if current_hour < 12:
        greeting = "Good morning, Prajwal!"
    elif current_hour < 17:
        greeting = "Good afternoon, Prajwal!"
    else:
        greeting = "Good evening, Prajwal!"
        
    sched_summary = (
        f"You have {len(todays_events)} meetings scheduled today. "
        f"Key commitments include '{todays_events[0].title if todays_events else 'Daily Focus'}' "
        f"and '{todays_events[1].title if len(todays_events) > 1 else 'Afternoon Checkin'}'. "
        f"You have open focus blocks between 12:00 PM - 1:00 PM and 3:30 PM - 4:30 PM."
    )
    
    suggested_actions = [
        "Send Q4 timeline signoff email to Sarah Jenkins (due by 3 PM)",
        "Schedule 45-min sync with Alex Rivera for Wednesday afternoon",
        "Confirm wildcard SSL certificate renewal on Cloudflare",
        "Block 90 mins for Deep Focus: Backend Agent Implementation"
    ]
    
    free_slots = [
        "09:30 AM - 11:00 AM",
        "12:00 PM - 01:00 PM",
        "02:00 PM - 02:30 PM",
        "03:30 PM - 04:30 PM",
        "05:00 PM - 06:00 PM"
    ]
    
    return MorningSummaryResponse(
        date=today.strftime("%A, %B %d, %Y"),
        greeting=greeting,
        schedule_summary=sched_summary,
        unread_emails_count=len(unread_emails),
        urgent_emails=unread_emails,
        todays_events=todays_events,
        suggested_actions=suggested_actions,
        free_slots=free_slots
    )

@router.get("/emails", response_model=List[EmailItem])
def get_emails():
    return store.emails
