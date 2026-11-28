#!/usr/bin/env bash
set -e

cd "$(dirname "$0")/backend"
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3.10 -m venv venv || python3 -m venv venv
    ./venv/bin/pip install -r requirements.txt
fi

echo "Starting TaskPilot FastAPI Backend on http://localhost:8000..."
PYTHONPATH=. ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
