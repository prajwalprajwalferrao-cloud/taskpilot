from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import CalendarEvent
from app.services.state_store import store
from app.services.google_service import google_service
from pydantic import BaseModel
import uuid

router = APIRouter(prefix="/api/calendar", tags=["calendar"])

class EventCreatePayload(BaseModel):
    title: str
    start_time: str
    end_time: str
    description: str = ""
    location: str = ""
    attendees: List[str] = []

@router.get("/events", response_model=List[CalendarEvent])
def get_events():
    if google_service.is_connected():
        live_events = google_service.fetch_live_calendar_events()
        if live_events:
            store.calendar_events = live_events
    return store.calendar_events

@router.post("/events", response_model=CalendarEvent)
def add_event(payload: EventCreatePayload):
    # If Google is connected, also insert into real Google Calendar
    if google_service.is_connected():
        google_service.create_live_calendar_event(
            title=payload.title,
            start_time=payload.start_time,
            end_time=payload.end_time,
            description=payload.description,
            location=payload.location,
            attendees=payload.attendees
        )

    new_event = CalendarEvent(
        id=f"evt-{uuid.uuid4().hex[:6]}",
        title=payload.title,
        start_time=payload.start_time,
        end_time=payload.end_time,
        description=payload.description,
        location=payload.location,
        attendees=payload.attendees
    )
    store.calendar_events.append(new_event)
    return new_event

@router.delete("/events/{event_id}")
def delete_event(event_id: str):
    init_len = len(store.calendar_events)
    store.calendar_events = [e for e in store.calendar_events if e.id != event_id]
    if len(store.calendar_events) == init_len:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"status": "deleted", "id": event_id}
