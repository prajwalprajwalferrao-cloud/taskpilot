import datetime
import uuid
import asyncio
from typing import Dict, Any, List, Tuple
from app.models.schemas import Step, ToolCallRecord, ApprovalRequest
from app.agent.tools import execute_tool
from app.services.state_store import store

async def run_mock_agent(goal: str, task_id: str) -> Tuple[str, List[Step], List[ToolCallRecord], List[ApprovalRequest]]:
    """
    Simulates high-fidelity tool-using AI agent execution with live step progression.
    Provides realistic tool calling, plan breakdown, and approval generation for all demo intents.
    """
    goal_lower = goal.lower()
    steps: List[Step] = []
    tool_records: List[ToolCallRecord] = []
    approvals: List[ApprovalRequest] = []
    response_text = ""
    today_str = datetime.date.today().isoformat()
    
    if "plan" in goal_lower or "week" in goal_lower:
        # 1. Step 1: Read calendar
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Inspect Calendar Commitments", status="in_progress", description="Fetching upcoming meetings for this week")
        steps.append(s1)
        store.update_task_progress(task_id, 20)
        await asyncio.sleep(0.3)
        
        cal_res = execute_tool("read_calendar", {"start_date": today_str}, task_id)
        tool_records.append(ToolCallRecord(tool_name="read_calendar", arguments={"start_date": today_str}, result=cal_res))
        s1.status = "done"
        s1.completed_at = datetime.datetime.now().isoformat()
        
        # 2. Step 2: Analyze schedule density & open blocks
        s2 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Calculate Schedule Density & Open Slots", status="in_progress", description="Analyzing gaps between client calls and standups")
        steps.append(s2)
        store.update_task_progress(task_id, 45)
        await asyncio.sleep(0.3)
        
        free_res = execute_tool("find_free_time", {"date": today_str, "duration_minutes": 60}, task_id)
        tool_records.append(ToolCallRecord(tool_name="find_free_time", arguments={"date": today_str, "duration_minutes": 60}, result=free_res))
        s2.status = "done"
        s2.completed_at = datetime.datetime.now().isoformat()
        
        # 3. Step 3: Prioritize action items and focus sessions
        s3 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Generate Actionable Todo Items", status="in_progress", description="Converting weekly objectives into tracked tasks")
        steps.append(s3)
        store.update_task_progress(task_id, 70)
        await asyncio.sleep(0.2)
        
        todo_res = execute_tool("create_todo", {"title": "Acme Corp Sprint Deliverables Signoff", "due_date": today_str, "priority": "high", "category": "Work"}, task_id)
        tool_records.append(ToolCallRecord(tool_name="create_todo", arguments={"title": "Acme Corp Sprint Deliverables Signoff"}, result=todo_res))
        s3.status = "done"
        s3.completed_at = datetime.datetime.now().isoformat()
        
        # 4. Step 4: Propose calendar focus block (requires approval!)
        s4 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Propose Deep Focus Block", status="in_progress", description="Creating approval card for calendar reservation")
        steps.append(s4)
        store.update_task_progress(task_id, 90)
        await asyncio.sleep(0.2)
        
        prop_res = execute_tool("propose_calendar_event", {
            "title": "Deep Focus: Weekly Strategy & Sprint Execution",
            "start_time": f"{today_str}T14:00:00",
            "end_time": f"{today_str}T15:30:00",
            "description": "Uninterrupted deep work session reserved by TaskPilot.",
            "location": "Focus Mode",
            "attendees": ["prajwal@taskpilot.app"]
        }, task_id)
        tool_records.append(ToolCallRecord(tool_name="propose_calendar_event", arguments={"title": "Deep Focus: Weekly Strategy & Sprint Execution"}, result=prop_res))
        
        appr_obj = store.approvals.get(prop_res["approval_id"])
        if appr_obj:
            approvals.append(appr_obj)
        s4.status = "done"
        s4.completed_at = datetime.datetime.now().isoformat()
        
        store.update_task_progress(task_id, 100, "needs_approval")
        response_text = (
            "I've analyzed your schedule and formulated your weekly plan:\n\n"
            "📅 **Calendar Overview**: You have 8 scheduled commitments, including the *Acme Corp Strategy Call* and the *1:1 with Engineering Lead*.\n\n"
            "⏰ **Available Windows**: You have prime focus blocks from **12:00 PM – 1:00 PM** and **3:30 PM – 4:30 PM**.\n\n"
            "✅ **Action Items Created**: Added *'Acme Corp Sprint Deliverables Signoff'* to your Todo tracker.\n\n"
            "🛡️ **Action Required**: I've prepared a proposed **Deep Focus Block (14:00 - 15:30)** on your calendar. Please review and approve using the card below."
        )

    elif "email" in goal_lower and ("draft" in goal_lower or "send" in goal_lower or "sarah" in goal_lower or "write" in goal_lower):
        # Email draft intent
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Analyze Email Context & Guidelines", status="in_progress", description="Reviewing project timeline requirements and recipient context")
        steps.append(s1)
        store.update_task_progress(task_id, 30)
        await asyncio.sleep(0.3)
        s1.status = "done"
        s1.completed_at = datetime.datetime.now().isoformat()
        
        s2 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Draft Email Content", status="in_progress", description="Drafting courteous, professional response with milestone approvals")
        steps.append(s2)
        store.update_task_progress(task_id, 65)
        await asyncio.sleep(0.3)
        
        recipient = "sarah.jenkins@acmecorp.com" if "sarah" in goal_lower else "team@taskpilot.app"
        draft_res = execute_tool("draft_email", {
            "to": recipient,
            "subject": "Re: Project timeline signoff for Q4 [Approved]",
            "body": (
                "Hi Sarah,\n\n"
                "I have reviewed the revised Q4 milestones and delivery timeline. Everything looks solid and fully aligns with our engineering capacity and resource allocation.\n\n"
                "You have our signoff to proceed with the sprint kickoff and unblock the design & QA teams. Please let me know if you need anything else before this afternoon's check-in.\n\n"
                "Best regards,\n"
                "Prajwal Ferrao"
            )
        }, task_id)
        tool_records.append(ToolCallRecord(tool_name="draft_email", arguments={"to": recipient, "subject": "Re: Project timeline signoff for Q4"}, result=draft_res))
        s2.status = "done"
        s2.completed_at = datetime.datetime.now().isoformat()
        
        appr_obj = store.approvals.get(draft_res["approval_id"])
        if appr_obj:
            approvals.append(appr_obj)
        
        s3 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Generate Safety Approval Card", status="done", description="Created interactive approval card; awaiting your authorization before transmission")
        steps.append(s3)
        
        store.update_task_progress(task_id, 100, "needs_approval")
        response_text = (
            f"I have drafted the response to **{recipient}** regarding the Q4 project timeline.\n\n"
            "🛡️ **Safety Guardrail Active**: As per TaskPilot safety protocol, no emails will ever be dispatched without your explicit sign-off.\n\n"
            "Please review the draft details below. You can **Approve**, **Edit** the wording, or **Reject** it."
        )

    elif "free" in goal_lower or "time" in goal_lower or "slot" in goal_lower or "meeting" in goal_lower:
        # Find free time intent
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Scan Calendar Availability", status="in_progress", description=f"Checking all scheduled events for {today_str}")
        steps.append(s1)
        store.update_task_progress(task_id, 40)
        await asyncio.sleep(0.3)
        
        cal_res = execute_tool("read_calendar", {"start_date": today_str}, task_id)
        tool_records.append(ToolCallRecord(tool_name="read_calendar", arguments={"start_date": today_str}, result=cal_res))
        s1.status = "done"
        
        s2 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Calculate Unconflicted Windows", status="in_progress", description="Filtering minimum 30-min buffer between meetings")
        steps.append(s2)
        store.update_task_progress(task_id, 80)
        await asyncio.sleep(0.3)
        
        free_res = execute_tool("find_free_time", {"date": today_str, "duration_minutes": 45}, task_id)
        tool_records.append(ToolCallRecord(tool_name="find_free_time", arguments={"date": today_str, "duration_minutes": 45}, result=free_res))
        s2.status = "done"
        
        store.update_task_progress(task_id, 100, "completed")
        slots = "\n".join([f"• 🕒 **{s}**" for s in free_res["free_slots"]])
        response_text = (
            f"Here are your verified free time windows for today ({today_str}):\n\n"
            f"{slots}\n\n"
            f"💡 **Recommendation**: {free_res['recommendation']}.\n"
            "Would you like me to draft an invite or propose one of these slots to a colleague?"
        )

    elif "summar" in goal_lower or "morning" in goal_lower or "brief" in goal_lower:
        # Morning briefing intent
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Fetch Unread Messages & Inquiries", status="in_progress", description="Filtering inbox for high-priority sender alerts")
        steps.append(s1)
        store.update_task_progress(task_id, 30)
        await asyncio.sleep(0.3)
        s1.status = "done"
        
        s2 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Sync Today's Agenda", status="in_progress", description="Cross-referencing Google Calendar meetings")
        steps.append(s2)
        store.update_task_progress(task_id, 65)
        await asyncio.sleep(0.3)
        cal_res = execute_tool("read_calendar", {"start_date": today_str}, task_id)
        s2.status = "done"
        
        s3 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Synthesize Executive Briefing", status="in_progress", description="Compiling actionable priorities and blocker alerts")
        steps.append(s3)
        store.update_task_progress(task_id, 90)
        await asyncio.sleep(0.2)
        s3.status = "done"
        
        store.update_task_progress(task_id, 100, "completed")
        unread_count = len([e for e in store.emails if e.is_unread])
        response_text = (
            f"☀️ **Good morning, Prajwal! Here is your daily executive briefing:**\n\n"
            f"📬 **Inbox Pulse**: You have **{unread_count} unread emails**. Most critical: *Sarah Jenkins* needs Q4 project timeline approval before 3 PM, and *Cloudflare* alerts an SSL certificate expiration in 3 days.\n\n"
            f"📅 **Today's Schedule**: 5 events scheduled. Key highlights:\n"
            f"• **09:00 - 09:30**: Daily Standup & Sprint Sync\n"
            f"• **11:00 - 12:00**: Product Architecture Review (Room Atlas)\n"
            f"• **14:30 - 15:30**: Client Strategy Call: Acme Corp (Zoom)\n"
            f"• **16:30 - 17:00**: 1:1 with Engineering Lead\n\n"
            f"🎯 **Suggested Next Move**: Would you like me to draft a quick signoff email to Sarah Jenkins?"
        )

    elif "todo" in goal_lower or "to-do" in goal_lower or "task" in goal_lower:
        # Create todo intent
        import re
        title_clean = re.sub(r'^(add\s*(to-do|todo|task)[:\s-]*)', '', goal, flags=re.I).strip() or "Review TaskPilot architecture documentation"
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Extract Task Metadata", status="in_progress", description="Parsing priority and target due date")
        steps.append(s1)
        store.update_task_progress(task_id, 50)
        await asyncio.sleep(0.2)
        s1.status = "done"
        
        todo_res = execute_tool("create_todo", {"title": title_clean, "due_date": today_str, "priority": "high", "category": "General"}, task_id)
        tool_records.append(ToolCallRecord(tool_name="create_todo", arguments={"title": title_clean}, result=todo_res))
        
        s2 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Register in Task Tracker", status="done", description="Task recorded successfully")
        steps.append(s2)
        
        s3 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Dispatch Google Calendar & Email Notifications", status="done", description=f"Scheduled calendar alert for {today_str} and dispatched email confirmation")
        steps.append(s3)
        
        store.update_task_progress(task_id, 100, "completed")
        response_text = (
            f"✅ **Added new task to your tracker:**\n\n"
            f"**\"{title_clean}\"**\n"
            f"• Priority: **High**\n"
            f"• Due Date: **{today_str}**\n"
            f"• Category: **General**\n\n"
            f"🔔 **Google Calendar Alert**: Created event *\"[Task Due] {title_clean}\"* with popup notification on {today_str}.\n"
            f"📧 **Email Notification**: Dispatched confirmation email to your inbox."
        )

    elif "remind" in goal_lower:
        # Reminder intent
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Schedule Reminder Alert", status="in_progress", description="Calculating notification timestamp")
        steps.append(s1)
        store.update_task_progress(task_id, 50)
        await asyncio.sleep(0.2)
        
        rem_res = execute_tool("set_reminder", {
            "title": "Check Acme Corp feedback & verify deployment",
            "reminder_time": f"{today_str}T17:00:00",
            "note": "Created via TaskPilot automated assistant"
        }, task_id)
        tool_records.append(ToolCallRecord(tool_name="set_reminder", arguments={"title": "Check Acme Corp feedback"}, result=rem_res))
        s1.status = "done"
        
        store.update_task_progress(task_id, 100, "completed")
        response_text = f"⏰ Scheduled reminder set for **today at 5:00 PM**:\n\n*\"Check Acme Corp feedback & verify deployment\"*"

    else:
        # General goal breakdown
        s1 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Deconstruct Goal into Actionable Stages", status="in_progress", description="Analyzing requested objective and identifying necessary tools")
        steps.append(s1)
        store.update_task_progress(task_id, 35)
        await asyncio.sleep(0.3)
        s1.status = "done"
        
        s2 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Check Schedule & Dependencies", status="in_progress", description="Querying state store for calendar and task alignment")
        steps.append(s2)
        store.update_task_progress(task_id, 75)
        await asyncio.sleep(0.3)
        cal_res = execute_tool("read_calendar", {"start_date": today_str}, task_id)
        tool_records.append(ToolCallRecord(tool_name="read_calendar", arguments={"start_date": today_str}, result=cal_res))
        s2.status = "done"
        
        s3 = Step(id=f"step-{uuid.uuid4().hex[:6]}", title="Formulate Execution Plan", status="done", description="Assembled tailored guidance")
        steps.append(s3)
        
        store.update_task_progress(task_id, 100, "completed")
        response_text = (
            f"I've broken down your goal: *\"{goal}\"* into sequential phases:\n\n"
            "1. **Phase 1: Environment & Context Check**: Validated schedule availability with 8 active calendar blocks.\n"
            "2. **Phase 2: Task Formulation**: Recommended splitting this into focused 30-45 minute execution sprints.\n"
            "3. **Phase 3: Approval Guardrail**: Any outbound communication or schedule modifications will be presented for your signoff.\n\n"
            "What specific tool would you like me to trigger next? (e.g., *Draft email*, *Find free time*, or *Add todo*)"
        )

    return response_text, steps, tool_records, approvals
