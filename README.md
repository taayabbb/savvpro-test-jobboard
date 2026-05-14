# JobBoard Pro

A full-stack job listing and application management platform built with FastAPI and Next.js.

## Tech Stack
- Backend: Python, FastAPI, SQLAlchemy, SQLite
- Frontend: Next.js 14, TypeScript, Tailwind CSS
- Testing: pytest, httpx

## Prerequisites
- Python 3.11+
- Node.js 18+

## Backend Setup
cd backend
pip3 install -r requirements.txt
python3 -m uvicorn main:app --reload --port 8000

API available at: http://localhost:8000
Swagger docs at: http://localhost:8000/docs

## Frontend Setup
cd frontend
npm install
npm run dev

App available at: http://localhost:3000

## Running Tests
cd backend
pip3 install pytest httpx
python3 -m pytest ../tests/ -v

## Pages
- / — Browse and search job listings
- /jobs/[id] — Job detail and apply form
- /jobs/[id]/applications — Applications pipeline with status workflow
- /dashboard — Analytics dashboard

## Key Design Decisions
- Duplicate applications blocked permanently (same email + job = 409)
- Pending applications auto-rejected when job is closed
- max_applicants cap keeps listing open but blocks new applications
- No authentication — manager actions are trust-based per spec
- SQLite stored at backend/jobboard.db (excluded from git)
