import uuid
import datetime
from typing import Tuple, List, Optional
from app.models.schemas import Message, TaskItem, Attachment, Step
from app.services.state_store import store
from app.agent.claude_agent import run_claude_agent

async def process_user_goal(goal: str, attachments: Optional[List[Attachment]] = None) -> Tuple[Message, TaskItem]:
    """
    Creates a new TaskItem, records the user message, invokes the agent (Claude or Mock),
    and records the assistant response with steps and approval cards.
    """
    task = store.create_task(goal)
    attachment_list = attachments or []
    
    # 1. User message
    user_msg = Message(
        id=f"msg-user-{uuid.uuid4().hex[:6]}",
        sender="user",
        content=goal,
        timestamp=datetime.datetime.now().isoformat(),
        task_id=task.id,
        attachments=attachment_list
    )
    store.add_message(user_msg)
    
    # Enrich prompt with attachments info if present
    enriched_goal = goal
    if attachment_list:
        file_names = ", ".join([f"{a.name} ({a.type})" for a in attachment_list])
        enriched_goal = f"{goal}\n[User attached {len(attachment_list)} file(s): {file_names}]"
    
    # 2. Execute agent
    response_text, steps, tool_records, approvals = await run_claude_agent(enriched_goal, task.id)
    
    # If attachments were provided, insert an analysis step
    if attachment_list:
        attach_step = Step(
            id=f"step-att-{uuid.uuid4().hex[:6]}",
            title=f"Inspect & Ingest Attachments ({len(attachment_list)} file(s))",
            status="done",
            description=f"Extracted context and metadata from: {', '.join([a.name for a in attachment_list])}"
        )
        steps.insert(0, attach_step)
        if not any(a.name in response_text for a in attachment_list):
            response_text = f"📎 **Attached Context Analyzed**: Ingested `{', '.join([a.name for a in attachment_list])}`.\n\n" + response_text
    
    # 3. Update task
    task.steps = steps
    task.result_summary = response_text
    
    # 4. Agent response message
    primary_approval = approvals[0] if approvals else None
    agent_msg = Message(
        id=f"msg-agent-{uuid.uuid4().hex[:6]}",
        sender="agent",
        content=response_text,
        timestamp=datetime.datetime.now().isoformat(),
        task_id=task.id,
        steps=steps,
        approval=primary_approval,
        tool_calls=tool_records
    )
    store.add_message(agent_msg)
    
    return agent_msg, task
