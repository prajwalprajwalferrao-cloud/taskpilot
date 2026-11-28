# TaskPilot 🧭 — AI Task Automation Agent

TaskPilot is an executive AI task automation agent designed with a modern glassmorphic interface, multi-step goal decomposition, tool use (calendar, free time, email drafts, todo tracking, reminders), and human-in-the-loop safety guardrails.

---

## ⚡ Tech Stack

- **Backend**: Python 3.10+ • FastAPI • Pydantic v2 • Uvicorn • httpx
- **AI Engine**: Claude 3.5 Sonnet tool use (via Anthropic SDK) with intelligent fallback simulator
- **Frontend**: React 18 • Tailwind CSS v4 • Lucide React • Vite
- **Integrations**: Google Calendar & Gmail (OAuth 2.0) + **Seed Demo Mode** for instant out-of-the-box operation

---

## 🚀 Key Features

1. **Autonomous Goal Decomposition**: Enter a high-level goal such as *"Plan my week"* or *"Draft email to Sarah regarding project approval"*. TaskPilot deconstructs the request into chronological stages and displays live progress indicators.
2. **AI Tool Calling**:
   - `read_calendar`: Scans scheduled commitments and agenda items.
   - `find_free_time`: Discovers open windows and unconflicted work blocks.
   - `draft_email`: Formats email drafts and triggers the safety approval gate.
   - `create_todo`: Generates prioritized deliverables with due dates and tags.
   - `set_reminder`: Schedules time-bound alerts.
   - `propose_calendar_event`: Prepares calendar events for user authorization.
3. **Interactive Safety Approval Step**:
   - Outbound actions (sending emails or scheduling calendar events) are intercepted and held in a **Pending Approval** state.
   - An interactive card presents full details with **[Approve & Execute]**, **[Edit]**, and **[Reject]** buttons.
   - When editing, users can modify recipients, subjects, body text, or meeting times inline before authorizing.
4. **Morning Briefing Summary**:
   - One-click daily briefing button synthesizing unread emails, today's schedule, open work windows, and recommended AI automations.
5. **Real-time Task History**:
   - Dedicated audit history page displaying every recorded goal with status badges (*Pending*, *Running*, *Done*, *Pending Approval*), progress bars, and execution logs.
6. **Modern Glassmorphic UI**:
   - Dark/Light mode toggle with persistence
   - Indigo to Purple gradients, 16px rounded corners (`rounded-2xl`), backdrop blur (`backdrop-blur-xl`), and animated loading skeletons
   - Quick action pills: `[Plan my week]`, `[Summarize emails]`, `[Find free time]`, `[Draft email]`, `[Add to-do]`

---

## 📁 Project Structure

```text
taskpilot/
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   │   ├── tools.py            # Tool specs & execution engine
│   │   │   ├── claude_agent.py     # Anthropic Claude 3.5 Sonnet tool use loop
│   │   │   ├── mock_agent.py       # High-fidelity simulated agent for demo mode
│   │   │   └── orchestrator.py     # Central goal orchestrator
│   │   ├── models/
│   │   │   └── schemas.py          # Pydantic data models
│   │   ├── routers/
│   │   │   ├── chat.py             # Agent chat & approval endpoints
│   │   │   ├── tasks.py            # Deliverables & todo tracker
│   │   │   ├── calendar.py         # Google Calendar endpoints
│   │   │   ├── summary.py          # Morning briefing & email endpoints
│   │   │   └── auth.py             # Google OAuth & demo controls
│   │   ├── services/
│   │   │   ├── demo_data.py        # Seeded calendar & email datasets
│   │   │   └── state_store.py      # In-memory reactive state manager
│   │   ├── config.py               # Environment configuration
│   │   └── main.py                 # FastAPI application
│   ├── tests/
│   │   └── test_agent_and_api.py   # Automated pytest suite
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TopBar.jsx          # Top navigation, search, theme & briefing trigger
│   │   │   ├── Sidebar.jsx         # Responsive sidebar navigation
│   │   │   ├── ApprovalCard.jsx    # Interactive Approve / Edit / Reject guardrail card
│   │   │   ├── StepTimeline.jsx    # Live step-by-step progress viewer
│   │   │   ├── MorningSummaryModal.jsx # Daily executive briefing modal
│   │   │   ├── LoadingSkeletons.jsx# Shimmer loading placeholders
│   │   │   └── ToastContainer.jsx  # Notification toasts
│   │   ├── views/
│   │   │   ├── ChatView.jsx        # Agent conversation stream & quick pills
│   │   │   ├── TasksView.jsx       # Todo & deliverables tracker
│   │   │   ├── CalendarView.jsx    # Visual calendar timeline & day picker
│   │   │   ├── HistoryView.jsx     # Execution audit history & progress bars
│   │   │   └── SettingsView.jsx    # System preferences & integrations
│   │   ├── context/
│   │   │   └── AppContext.jsx      # Global React state & theme provider
│   │   ├── services/
│   │   │   └── api.js              # REST client
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css               # Glassmorphism & custom utility classes
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
├── .env.example
├── start_backend.sh                # Single-command backend launcher
├── start_frontend.sh               # Single-command frontend launcher
└── README.md
```

---

## 🛠️ Quickstart Guide

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python3.10 -m venv venv || python3 -m venv venv
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# (Optional) Copy .env.example to .env
cp .env.example .env

# Run FastAPI server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
The backend API is now accessible at `http://localhost:8000` (docs at `http://localhost:8000/docs`).

### 2. Frontend Setup

```bash
cd frontend

# Install npm dependencies
npm install

# Start Vite dev server
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🧪 Testing

To execute the automated backend test suite:

```bash
cd backend
PYTHONPATH=. ./venv/bin/pytest tests
```

---

## 🛡️ Safety Rules & Demo Mode

- **Zero-Drift Safety Policy**: No external message transmission or calendar alteration occurs automatically. Every draft email and proposed meeting yields an interactive `ApprovalCard`.
- **Offline Demo Mode**: Pre-loaded with realistic corporate calendar events, urgent emails (e.g. Acme Corp Q4 timeline signoff), and pending deliverables. Works right away without needing live Google OAuth or an Anthropic API key.
- **Enabling Live Claude & Google API**:
  Add your keys to `backend/.env`:
  ```bash
  ANTHROPIC_API_KEY=sk-ant-api03-...
  GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
  GOOGLE_CLIENT_SECRET=your-secret
  DEMO_MODE=false
  ```
