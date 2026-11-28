from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import chat, tasks, calendar, summary, auth

app = FastAPI(
    title="TaskPilot API",
    description="Backend API for TaskPilot AI Task Automation Agent with Claude Tool Calling & Human Approval Guardrails",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(chat.router)
app.include_router(tasks.router)
app.include_router(calendar.router)
app.include_router(summary.router)
app.include_router(auth.router)

@app.get("/")
def read_root():
    return {
        "app": "TaskPilot AI Task Automation Agent",
        "status": "online",
        "demo_mode": settings.demo_mode,
        "has_anthropic_key": bool(settings.anthropic_api_key)
    }

@app.get("/health")
def health():
    return {"status": "ok"}
