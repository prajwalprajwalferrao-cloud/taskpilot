import os
import json
import uuid
import datetime
from typing import Dict, Any, List, Tuple
from app.config import settings
from app.models.schemas import Step, ToolCallRecord, ApprovalRequest
from app.agent.tools import CLAUDE_TOOLS, execute_tool
from app.agent.mock_agent import run_mock_agent
from app.services.state_store import store

SYSTEM_PROMPT = """You are TaskPilot, an AI executive task automation agent.
You assist busy professionals in organizing their day, planning their week, synthesizing inbox priorities, finding free meeting windows, drafting correspondence, and organizing tasks.

SAFETY RULES:
1. You must NEVER send an email or finalize a calendar event directly without human-in-the-loop approval.
2. When the user asks to send an email, use the `draft_email` tool. This creates a pending approval card for the user.
3. When the user asks to book or schedule a meeting/event, use `propose_calendar_event` tool so the user can approve, edit, or reject it.
4. For read actions (read_calendar, find_free_time) or internal task tracking (create_todo, set_reminder), execute directly.
5. In your responses, clearly describe what steps you took, summarize tool findings, and highlight any pending approvals awaiting user action.
"""

async def run_claude_agent(goal: str, task_id: str) -> Tuple[str, List[Step], List[ToolCallRecord], List[ApprovalRequest]]:
    api_key = settings.anthropic_api_key.strip()
    
    # If no API key or explicitly in demo mode without key, use high-fidelity mock agent
    if not api_key:
        return await run_mock_agent(goal, task_id)
    
    try:
        from anthropic import AsyncAnthropic
        client = AsyncAnthropic(api_key=api_key)
        
        steps: List[Step] = []
        tool_records: List[ToolCallRecord] = []
        approvals: List[ApprovalRequest] = []
        
        # Step 1: Goal analysis
        s1 = Step(
            id=f"step-{uuid.uuid4().hex[:6]}",
            title="Analyze Goal & Select Tools",
            status="in_progress",
            description=f"Deconstructing goal: '{goal}'"
        )
        steps.append(s1)
        store.update_task_progress(task_id, 25)
        
        messages = [
            {"role": "user", "content": goal}
        ]
        
        # Execute initial call
        response = await client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=2048,
            system=SYSTEM_PROMPT,
            messages=messages,
            tools=CLAUDE_TOOLS
        )
        s1.status = "done"
        s1.completed_at = datetime.datetime.now().isoformat()
        
        # Tool execution loop
        loop_count = 0
        while response.stop_reason == "tool_use" and loop_count < 5:
            loop_count += 1
            tool_use_blocks = [b for b in response.content if b.type == "tool_use"]
            tool_results_content = []
            
            for tool_block in tool_use_blocks:
                t_name = tool_block.name
                t_input = tool_block.input
                t_id = tool_block.id
                
                step_tool = Step(
                    id=f"step-{uuid.uuid4().hex[:6]}",
                    title=f"Execute: {t_name}",
                    status="in_progress",
                    description=f"Calling {t_name} with parameters: {json.dumps(t_input)}"
                )
                steps.append(step_tool)
                store.update_task_progress(task_id, min(90, 30 + loop_count * 20))
                
                try:
                    result = execute_tool(t_name, t_input, task_id)
                    tool_records.append(ToolCallRecord(tool_name=t_name, arguments=t_input, result=result, status="success"))
                    step_tool.status = "done"
                    step_tool.completed_at = datetime.datetime.now().isoformat()
                    
                    if isinstance(result, dict) and result.get("status") == "requires_approval":
                        appr_id = result.get("approval_id")
                        appr_obj = store.approvals.get(appr_id)
                        if appr_obj:
                            approvals.append(appr_obj)
                            
                    tool_results_content.append({
                        "type": "tool_result",
                        "tool_use_id": t_id,
                        "content": json.dumps(result)
                    })
                except Exception as e:
                    tool_records.append(ToolCallRecord(tool_name=t_name, arguments=t_input, result=None, status="error", error=str(e)))
                    step_tool.status = "failed"
                    tool_results_content.append({
                        "type": "tool_result",
                        "tool_use_id": t_id,
                        "content": json.dumps({"error": str(e)})
                    })
            
            messages.append({"role": "assistant", "content": response.content})
            messages.append({"role": "user", "content": tool_results_content})
            
            response = await client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=2048,
                system=SYSTEM_PROMPT,
                messages=messages,
                tools=CLAUDE_TOOLS
            )
        
        # Extract text response
        text_content = "".join([b.text for b in response.content if hasattr(b, "text")])
        final_status = "needs_approval" if approvals else "completed"
        store.update_task_progress(task_id, 100, final_status)
        return text_content, steps, tool_records, approvals

    except Exception as exc:
        print(f"[ClaudeAgent] Warning: Falling back to mock agent due to API exception: {exc}")
        return await run_mock_agent(goal, task_id)
