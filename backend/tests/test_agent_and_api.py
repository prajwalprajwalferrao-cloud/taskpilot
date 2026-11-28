import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.agent.tools import execute_tool
from app.services.state_store import store

client = TestClient(app)

def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}

def test_read_calendar_tool():
    res = execute_tool("read_calendar", {"start_date": "2026-11-24"}, "task-test-01")
    assert "events" in res
    assert len(res["events"]) > 0

def test_find_free_time_tool():
    res = execute_tool("find_free_time", {"date": "2026-11-24", "duration_minutes": 30}, "task-test-02")
    assert "free_slots" in res
    assert len(res["free_slots"]) > 0

def test_draft_email_requires_approval():
    res = execute_tool("draft_email", {
        "to": "test@partner.com",
        "subject": "Proposal review",
        "body": "Let us connect soon."
    }, "task-test-03")
    assert res["status"] == "requires_approval"
    approval_id = res["approval_id"]
    assert approval_id in store.approvals
    assert store.approvals[approval_id].status == "pending"

def test_approval_resolution_approves_action():
    # Draft email first
    res = execute_tool("draft_email", {
        "to": "client@acme.com",
        "subject": "Contract Signed",
        "body": "Here is the signed copy."
    }, "task-test-04")
    appr_id = res["approval_id"]
    
    # Resolve via API
    resp = client.post(f"/api/chat/approvals/{appr_id}", json={"action": "approve"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "approved"

def test_chat_endpoint_goal():
    resp = client.post("/api/chat", json={"message": "Plan my week"})
    assert resp.status_code == 200
    body = resp.json()
    assert "message" in body
    assert "task" in body
    assert len(body["task"]["steps"]) > 0

def test_morning_summary_endpoint():
    resp = client.get("/api/summary/morning")
    assert resp.status_code == 200
    data = resp.json()
    assert "todays_events" in data
    assert "urgent_emails" in data
    assert "free_slots" in data
