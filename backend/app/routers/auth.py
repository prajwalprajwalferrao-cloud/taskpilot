from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import RedirectResponse
from typing import Optional
from pydantic import BaseModel
from app.config import settings
from app.services.state_store import store
from app.services.google_service import google_service

router = APIRouter(prefix="/api/auth", tags=["auth"])

class GoogleCredentialsPayload(BaseModel):
    client_id: str
    client_secret: Optional[str] = ""

@router.get("/status")
def get_auth_status():
    is_connected = google_service.is_connected()
    user_info = google_service.user_info or {}
    
    user_name = user_info.get("name") or "Prajwal Ferrao"
    user_email = user_info.get("email") or "prajwal@taskpilot.app"
    user_avatar = user_info.get("picture") or "https://api.dicebear.com/7.x/avataaars/svg?seed=Prajwal"

    return {
        "demo_mode": not is_connected and (settings.demo_mode or not bool(settings.google_client_id)),
        "google_connected": is_connected,
        "has_client_id": bool(settings.google_client_id),
        "user": {
            "name": user_name,
            "email": user_email,
            "avatar": user_avatar
        }
    }

@router.get("/google/url")
def get_google_auth_url():
    if not settings.google_client_id:
        return {
            "auth_url": None,
            "demo_mode": True,
            "message": "Google Client ID is not configured. Please enter your Google Client ID in Settings."
        }
    
    try:
        url = google_service.get_auth_url()
        return {
            "auth_url": url,
            "demo_mode": False
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/google/login")
def google_login_direct():
    """Direct redirect to Google OAuth consent screen."""
    if not settings.google_client_id:
        raise HTTPException(status_code=400, detail="Google Client ID not configured")
    url = google_service.get_auth_url()
    return RedirectResponse(url=url)

@router.get("/google/callback")
async def google_callback(code: str = ""):
    if not code:
        raise HTTPException(status_code=400, detail="Missing Google authorization code")
    
    try:
        # 1. Exchange code for real tokens
        await google_service.exchange_code(code)
        store.google_tokens = google_service.tokens
        
        # 2. Fetch user's real Google Calendar events
        live_events = google_service.fetch_live_calendar_events()
        if live_events:
            store.calendar_events = live_events

        return RedirectResponse(url=f"{settings.frontend_url}?auth=success")
    except Exception as e:
        print(f"[GoogleOAuth] Callback error: {e}")
        # Even if error occurs, redirect with error status
        return RedirectResponse(url=f"{settings.frontend_url}?auth=error&detail={str(e)}")

@router.post("/google/credentials")
def set_google_credentials(payload: GoogleCredentialsPayload):
    if not payload.client_id.strip():
        raise HTTPException(status_code=400, detail="Client ID cannot be empty")
    
    settings.google_client_id = payload.client_id.strip()
    if payload.client_secret:
        settings.google_client_secret = payload.client_secret.strip()
    settings.demo_mode = False
    
    # Generate Google OAuth consent URL
    auth_url = google_service.get_auth_url()
    
    return {
        "status": "success",
        "message": "Google Client ID configured. You can now click Connect Google Account.",
        "client_id": settings.google_client_id[:12] + "...",
        "auth_url": auth_url
    }

@router.post("/google/disconnect")
def disconnect_google():
    google_service.tokens = None
    google_service.user_info = None
    store.google_tokens = None
    settings.demo_mode = True
    store.seed_demo_data()
    return {"status": "success", "message": "Google Account disconnected. Reverted to Demo Mode."}

@router.post("/demo/reset")
def reset_demo_data():
    store.seed_demo_data()
    return {"status": "success", "message": "Demo data reset successfully"}
