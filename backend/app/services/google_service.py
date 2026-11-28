import datetime
import httpx
from typing import Dict, Any, List, Optional
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from app.config import settings
from app.models.schemas import CalendarEvent

GOOGLE_SCOPES = [
    "openid",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/calendar.readonly",
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.send"
]

class GoogleService:
    def __init__(self):
        self.tokens: Optional[Dict[str, Any]] = None
        self.user_info: Optional[Dict[str, Any]] = None

    def is_connected(self) -> bool:
        return bool(self.tokens and self.tokens.get("access_token"))

    def get_auth_url(self) -> str:
        """Generates the Google OAuth 2.0 Consent URL."""
        if not settings.google_client_id:
            raise ValueError("GOOGLE_CLIENT_ID is not configured in settings or .env")
        
        scope_str = "%20".join(GOOGLE_SCOPES)
        return (
            f"https://accounts.google.com/o/oauth2/v2/auth?"
            f"client_id={settings.google_client_id}&"
            f"redirect_uri={settings.google_redirect_uri}&"
            f"response_type=code&"
            f"scope={scope_str}&"
            f"access_type=offline&"
            f"prompt=consent"
        )

    async def exchange_code(self, code: str) -> Dict[str, Any]:
        """Exchanges authorization code for Google Access & Refresh tokens."""
        token_endpoint = "https://oauth2.googleapis.com/token"
        data = {
            "code": code,
            "client_id": settings.google_client_id,
            "client_secret": settings.google_client_secret,
            "redirect_uri": settings.google_redirect_uri,
            "grant_type": "authorization_code"
        }

        async with httpx.AsyncClient() as client:
            resp = await client.post(token_endpoint, data=data)
            if resp.status_code != 200:
                raise Exception(f"Google Token Exchange Failed: {resp.text}")
            tokens = resp.json()

        self.tokens = tokens
        
        # Fetch user profile
        await self.fetch_user_info()
        return tokens

    async def fetch_user_info(self) -> Dict[str, Any]:
        """Fetches the authenticated user profile from Google."""
        if not self.tokens or not self.tokens.get("access_token"):
            return {}

        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {self.tokens['access_token']}"}
            )
            if resp.status_code == 200:
                self.user_info = resp.json()
                return self.user_info
        return {}

    def get_credentials(self) -> Credentials:
        if not self.tokens:
            raise Exception("No Google tokens available")
        return Credentials(
            token=self.tokens.get("access_token"),
            refresh_token=self.tokens.get("refresh_token"),
            token_uri="https://oauth2.googleapis.com/token",
            client_id=settings.google_client_id,
            client_secret=settings.google_client_secret,
            scopes=GOOGLE_SCOPES
        )

    def fetch_live_calendar_events(self, max_results: int = 25) -> List[CalendarEvent]:
        """Fetches live Google Calendar events from the user's primary calendar."""
        if not self.is_connected():
            return []

        try:
            creds = self.get_credentials()
            service = build("calendar", "v3", credentials=creds)
            
            # Start from beginning of today
            now = datetime.datetime.utcnow().isoformat() + "Z"
            events_result = service.events().list(
                calendarId="primary",
                timeMin=now,
                maxResults=max_results,
                singleEvents=True,
                orderBy="startTime"
            ).execute()
            
            items = events_result.get("items", [])
            calendar_events = []
            
            for item in items:
                start = item.get("start", {}).get("dateTime") or item.get("start", {}).get("date")
                end = item.get("end", {}).get("dateTime") or item.get("end", {}).get("date")
                attendees = [a.get("email") for a in item.get("attendees", []) if a.get("email")]
                
                cal_evt = CalendarEvent(
                    id=item.get("id"),
                    title=item.get("summary", "Untitled Meeting"),
                    start_time=start or "",
                    end_time=end or "",
                    description=item.get("description", ""),
                    location=item.get("location", item.get("hangoutLink", "")),
                    attendees=attendees
                )
                calendar_events.append(cal_evt)
                
            return calendar_events
        except Exception as e:
            print(f"[GoogleService] Error fetching Google Calendar events: {e}")
            return []

    def create_live_calendar_event(
        self,
        title: str,
        start_time: str,
        end_time: str,
        description: str = "",
        location: str = "",
        attendees: List[str] = None
    ) -> Optional[Dict[str, Any]]:
        """Inserts a real event into Google Calendar with popup and email reminders."""
        if not self.is_connected():
            return None

        try:
            creds = self.get_credentials()
            service = build("calendar", "v3", credentials=creds)

            body = {
                "summary": title,
                "description": description,
                "location": location,
                "start": {"dateTime": start_time if "T" in start_time else f"{start_time}T09:00:00Z"},
                "end": {"dateTime": end_time if "T" in end_time else f"{end_time}T10:00:00Z"},
                "reminders": {
                    "useDefault": False,
                    "overrides": [
                        {"method": "popup", "minutes": 15},
                        {"method": "email", "minutes": 60}
                    ]
                }
            }
            if attendees:
                body["attendees"] = [{"email": a} for a in attendees]

            created = service.events().insert(calendarId="primary", body=body).execute()
            return created
        except Exception as e:
            print(f"[GoogleService] Error creating live Google Calendar event: {e}")
            return None

google_service = GoogleService()
