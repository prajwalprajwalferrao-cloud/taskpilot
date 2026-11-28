from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.models.schemas import ChatRequest, Message, ApprovalAction, ApprovalRequest
from app.agent.orchestrator import process_user_goal
from app.services.state_store import store

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("", response_model=Dict[str, Any])
async def send_chat_message(req: ChatRequest):
    if not req.message or not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    
    agent_msg, task = await process_user_goal(req.message.strip(), req.attachments)
    return {
        "message": agent_msg.model_dump(),
        "task": task.model_dump()
    }

@router.get("/messages", response_model=List[Message])
def get_messages():
    return store.get_messages()

@router.post("/approvals/{approval_id}", response_model=ApprovalRequest)
def handle_approval_action(approval_id: str, payload: ApprovalAction):
    updated = store.resolve_approval(
        approval_id=approval_id,
        action=payload.action,
        edited_details=payload.edited_details
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Approval request not found")
    
    # Also update any message containing this approval
    for msg in store.messages:
        if msg.approval and msg.approval.id == approval_id:
            msg.approval = updated
            
    return updated
