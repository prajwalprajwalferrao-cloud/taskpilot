import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
import datetime

doc = docx.Document()

# Adjust margins
sections = doc.sections
for s in sections:
    s.top_margin = Inches(1.0)
    s.bottom_margin = Inches(1.0)
    s.left_margin = Inches(1.0)
    s.right_margin = Inches(1.0)

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))

# Styles
title = doc.add_heading(level=0)
run_title = title.add_run("TaskPilot 🧭 — Autonomous AI Task Automation Agent")
run_title.font.size = Pt(24)
run_title.font.bold = True
run_title.font.color.rgb = RGBColor(99, 102, 241) # Indigo

subtitle = doc.add_paragraph()
sub_run = subtitle.add_run("Comprehensive Technical Documentation, Architecture, API Reference & Operational Runbook")
sub_run.font.size = Pt(13)
sub_run.font.italic = True
sub_run.font.color.rgb = RGBColor(100, 116, 139)

meta_p = doc.add_paragraph()
meta_p.add_run(f"Generated: {datetime.date.today().strftime('%B %d, %Y')} | Version: 2.5 (Futuristic SaaS Edition) | Author: DeepMind & Prajwal Ferrao\n")

doc.add_heading("1. Executive Summary & What the Project Does", level=1)
doc.add_paragraph(
    "TaskPilot is an enterprise-grade autonomous AI task automation agent and executive dashboard. "
    "It empowers busy professionals and leaders to delegate high-level operational goals—such as 'Plan my week', "
    "'Draft email to Sarah regarding project approval', or 'Find free focus blocks'—to an intelligent agent orchestrator."
)
doc.add_paragraph(
    "Key Capabilities and Core Workflow:\n"
    "• Autonomous Goal Decomposition: Translates abstract prompts into discrete chronological phases.\n"
    "• Multi-Tool Calling: Selects and calls specialized tools across Google Calendar, Gmail, task trackers, and reminders.\n"
    "• Zero-Drift Human-in-the-Loop Safety: Enforces an immutable guardrail where NO emails are transmitted and NO calendar events are booked without explicit user review via interactive Approve / Edit / Reject cards.\n"
    "• Morning Briefing Intelligence: One-click synthesis of unread inbox alerts, daily meetings, and recommended automations.\n"
    "• Multi-Modal Interaction: Real-time Voice-to-Text dictation, Audio Read-Aloud (TTS), and file/image attachment uploads (+).\n"
    "• Google Calendar & Gmail Notifications: Automatically schedules calendar reminder alerts and dispatches confirmation emails for every registered deliverable."
)

doc.add_heading("2. Complete Technology Stack & Tools Used", level=1)

table_tech = doc.add_table(rows=1, cols=3)
table_tech.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_cells = table_tech.rows[0].cells
hdr_cells[0].text = "Layer"
hdr_cells[1].text = "Technology / Library"
hdr_cells[2].text = "Purpose & Role"
for cell in hdr_cells:
    set_cell_background(cell, "4F46E5")
    for p in cell.paragraphs:
        for r in p.runs:
            r.font.bold = True
            r.font.color.rgb = RGBColor(255, 255, 255)

tech_data = [
    ("Backend API", "FastAPI (Python 3.10+)", "High-performance async REST API, CORS middleware, OpenAPI documentation."),
    ("Data Validation", "Pydantic v2", "Strict schema validation and data serialization for messages, tasks, and tools."),
    ("ASGI Server", "Uvicorn", "Lightning-fast asynchronous server with live reload capability."),
    ("AI Engine", "Anthropic Claude 3.5 Sonnet SDK", "Official Claude tool-calling loop (claude-3-5-sonnet-20241022)."),
    ("Fallback Simulator", "Python Async Engine", "Offline high-fidelity agent that simulates multi-step tool reasoning in demo mode."),
    ("Frontend Framework", "React 18 + Vite 6", "Modern reactive component tree with sub-second hot module replacement."),
    ("Styling & Glassmorphism", "Tailwind CSS v4", "Bespoke cyber-glass surfaces, neon aurora gradients, and responsive layouts."),
    ("Icons", "Lucide React", "Comprehensive futuristic icon pack."),
    ("Motion & Animations", "Framer Motion", "Staggered card entrances, animated AI Orb, and smooth spring physics."),
    ("Confetti Effects", "canvas-confetti", "Celebratory particle burst upon human approval authorization."),
    ("Speech Recognition", "Web Speech API", "Browser-native voice-to-text dictation with live transcription banner."),
    ("Speech Synthesis", "SpeechSynthesis API", "Text-to-Speech audio read-aloud playback for agent responses."),
    ("Integrations", "Google OAuth 2.0 / Google APIs", "Google Calendar API (v3) & Gmail API (v1) client libraries."),
    ("Automated Testing", "Pytest + Pytest-Asyncio", "Comprehensive test suite verifying tools, approval gates, and endpoints.")
]

for layer, tech, role in tech_data:
    row = table_tech.add_row().cells
    row[0].text = layer
    row[1].text = tech
    row[2].text = role
    set_cell_background(row[0], "F8FAFC")

doc.add_paragraph()

doc.add_heading("3. Detailed Breakdown of APIs Used", level=1)

doc.add_heading("3.1 External & Third-Party APIs", level=2)
doc.add_paragraph(
    "1. Anthropic Claude API (claude-3-5-sonnet-20241022):\n"
    "   - Endpoint: https://api.anthropic.com/v1/messages\n"
    "   - Function: Autonomous reasoning and tool-calling loop. Provided with custom JSON schemas for read_calendar, find_free_time, draft_email, create_todo, set_reminder, and propose_calendar_event.\n\n"
    "2. Google Calendar API (v3):\n"
    "   - Endpoints: /calendars/primary/events (list, insert, delete)\n"
    "   - Scopes: https://www.googleapis.com/auth/calendar.readonly, https://www.googleapis.com/auth/calendar.events\n"
    "   - Function: Syncs scheduled meetings, discovers unconflicted focus windows, and creates task reminder alerts.\n\n"
    "3. Gmail API (v1):\n"
    "   - Endpoints: /users/me/messages (list, get, send), /users/me/drafts\n"
    "   - Scopes: https://www.googleapis.com/auth/gmail.readonly, https://www.googleapis.com/auth/gmail.send\n"
    "   - Function: Reads unread executive alerts, drafts correspondence, and dispatches task notifications.\n\n"
    "4. Web Speech API:\n"
    "   - Interfaces: window.SpeechRecognition / webkitSpeechRecognition and window.speechSynthesis.\n"
    "   - Function: Client-side voice dictation and audio read-aloud without external paid speech services."
)

doc.add_heading("3.2 Internal TaskPilot REST API Reference", level=2)

table_api = doc.add_table(rows=1, cols=3)
table_api.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr_api = table_api.rows[0].cells
hdr_api[0].text = "Method & Endpoint"
hdr_api[1].text = "Request Body / Parameters"
hdr_api[2].text = "Description & Response"
for cell in hdr_api:
    set_cell_background(cell, "06B6D4") # Cyan
    for p in cell.paragraphs:
        for r in p.runs:
            r.font.bold = True
            r.font.color.rgb = RGBColor(255, 255, 255)

api_endpoints = [
    ("POST /api/chat", '{"message": "Plan my week", "attachments": [...]}', "Sends goal to AI agent; decomposes into steps, executes tools, returns message and task with approvals."),
    ("GET /api/chat/messages", "None", "Returns full conversational history with attachments, step logs, and approval cards."),
    ("POST /api/chat/approvals/{id}", '{"action": "approve"|"edit"|"reject", "edited_details": {...}}', "Authorizes, edits, or rejects a sensitive action; triggers real side-effect execution upon approval."),
    ("GET /api/summary/morning", "None", "Compiles daily executive briefing: meetings, unread emails, open focus blocks, and 1-click recommendations."),
    ("GET /api/tasks", "None", "Lists all recorded tasks, execution status (Done, Running, Pending Approval), progress %, and audit logs."),
    ("POST /api/tasks/todos/create", '{"title": "Review Q4 roadmap", "priority": "high", "category": "Work"}', "Adds deliverable; automatically schedules Google Calendar alert and dispatches email notification."),
    ("PATCH /api/tasks/todos/{id}/toggle", "None", "Toggles task completion status."),
    ("GET /api/calendar/events", "None", "Returns Google Calendar events timeline."),
    ("POST /api/auth/google/credentials", '{"client_id": "...", "client_secret": "..."}', "Stores Google OAuth Client credentials at runtime and initializes live OAuth connectivity."),
    ("POST /api/auth/demo/reset", "None", "Resets in-memory state back to seeded demo dataset.")
]

for ep, req, desc in api_endpoints:
    row = table_api.add_row().cells
    row[0].text = ep
    row[1].text = req
    row[2].text = desc
    set_cell_background(row[0], "F8FAFC")

doc.add_paragraph()

doc.add_heading("4. Operational Runbook & Execution Commands", level=1)
doc.add_paragraph(
    "To start, run, and test TaskPilot, use the following verified shell commands:"
)

doc.add_heading("4.1 Starting the FastAPI Backend Server", level=2)
p_cmd1 = doc.add_paragraph()
r_cmd1 = p_cmd1.add_run(
    "cd /Users/prajwalferrao/Documents/taskpilot/backend\n"
    "# Activate Virtual Environment\n"
    "source venv/bin/activate\n"
    "# Start Backend Server with Auto-Reload on Port 8000\n"
    "PYTHONPATH=. ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload\n"
    "# Or use the root script: ./start_backend.sh"
)
r_cmd1.font.name = "Courier New"
r_cmd1.font.size = Pt(9.5)

doc.add_heading("4.2 Starting the React + Vite Frontend Server", level=2)
p_cmd2 = doc.add_paragraph()
r_cmd2 = p_cmd2.add_run(
    "cd /Users/prajwalferrao/Documents/taskpilot/frontend\n"
    "# Install dependencies (if needed)\n"
    "npm install\n"
    "# Start Development Server on Port 5173\n"
    "npm run dev\n"
    "# Or use the root script: ./start_frontend.sh"
)
r_cmd2.font.name = "Courier New"
r_cmd2.font.size = Pt(9.5)

doc.add_heading("4.3 Running Automated Tests", level=2)
p_cmd3 = doc.add_paragraph()
r_cmd3 = p_cmd3.add_run(
    "cd /Users/prajwalferrao/Documents/taskpilot/backend\n"
    "PYTHONPATH=. ./venv/bin/pytest tests\n"
    "# Output: 7 passed in ~1.3 seconds"
)
r_cmd3.font.name = "Courier New"
r_cmd3.font.size = Pt(9.5)

doc.add_heading("4.4 Environment Configuration (.env)", level=2)
p_cmd4 = doc.add_paragraph()
r_cmd4 = p_cmd4.add_run(
    "# Location: backend/.env\n"
    "ANTHROPIC_API_KEY=your_claude_api_key_here\n"
    "DEMO_MODE=true  # Set false to enforce live Claude + live Google APIs\n"
    "GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com\n"
    "GOOGLE_CLIENT_SECRET=your_client_secret\n"
    "GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback\n"
    "HOST=0.0.0.0\n"
    "PORT=8000\n"
    "FRONTEND_URL=http://localhost:5173"
)
r_cmd4.font.name = "Courier New"
r_cmd4.font.size = Pt(9.5)

doc.add_heading("5. Architecture & File Structure Summary", level=1)
doc.add_paragraph(
    "• backend/app/agent/tools.py: Anthropic function specifications and side-effect interceptor.\n"
    "• backend/app/agent/claude_agent.py: Official Anthropic Claude 3.5 Sonnet tool-calling client.\n"
    "• backend/app/agent/mock_agent.py: Offline intelligent agent simulator for demo workflows.\n"
    "• backend/app/agent/orchestrator.py: Central coordinator linking tasks, steps, messages, and attachments.\n"
    "• backend/app/services/state_store.py: In-memory reactive state manager (calendar, emails, tasks, approvals).\n"
    "• frontend/src/components/AIOrb.jsx: Concentric orbital rings with pulsing plasma core.\n"
    "• frontend/src/components/AuroraBackground.jsx: Canvas particle engine + aurora mesh glow.\n"
    "• frontend/src/components/WorkflowVisualizer.jsx: Live node topology with animated flowing pulse wires.\n"
    "• frontend/src/components/CommandPalette.jsx: Global Cmd+K / Ctrl+K keyboard command palette.\n"
    "• frontend/src/components/ApprovalCard.jsx: Interactive human-in-the-loop authorization card with inline editor.\n"
    "• frontend/src/views/OverviewView.jsx: High-level operations deck with KPI counters and velocity curves.\n"
    "• frontend/src/views/AgentRosterView.jsx: Squad management for Orchestrator, Chronos, Hermes, Sentinel, TaskMaster."
)

doc_path = "/Users/prajwalferrao/Documents/taskpilot/TaskPilot_Complete_Documentation.docx"
doc.save(doc_path)
print(f"Successfully generated: {doc_path}")
