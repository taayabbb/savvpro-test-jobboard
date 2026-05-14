# AI Usage Log — JobBoard Pro

## Tool Used
Claude Code (claude-sonnet-4-20250514) via terminal — used throughout the entire build process.

## How I Directed the AI
I designed the full architecture, resolved all ambiguities, and planned the status workflow before writing a single prompt. Each prompt was scoped to one concern. I reviewed all output, ran tests manually, and corrected mistakes before committing.

## Verbatim Prompts

### Prompt 1 — Project Scaffold and Architecture
"I'm building JobBoard Pro — a full-stack job board assessment project. Set up the project scaffold inside the current directory. Create this folder structure: /backend/ /frontend/ /tests/ .gitignore..."
[Note: full prompt used in Phase 1]

### Prompt 2 — Backend Core
"Build the FastAPI backend in the /backend/ directory. Use Python with FastAPI, SQLAlchemy (sync), and SQLite. Requirements: 1. Use this file structure: /backend/ main.py — FastAPI app factory..."
[Note: full prompt used in Phase 2]

### Prompt 3 — Applications and Status Workflow
"Add the applications and status workflow features to the existing FastAPI backend. In routers/applications.py create: POST /api/jobs/{job_id}/apply..."
[Note: full prompt used in Phase 3]

### Prompt 4 — Test Suite
"Create a comprehensive test suite in /tests/ using pytest. Create /tests/conftest.py with a pytest fixture that creates a fresh in-memory SQLite database for each test..."
[Note: full prompt used in Phase 4]

### Prompt 5 — Next.js Frontend
"Create a Next.js 14 frontend in the /frontend/ directory. First run this command to create the Next.js app: cd frontend && npx create-next-app@latest..."
[Note: full prompt used in Phase 5]

## Documented AI Errors and Corrections

### Error 1 — CORS not configured correctly
**What AI did:** Generated CORS middleware but forgot to include allow_credentials=True and specific methods list.
**What was wrong:** Frontend fetch calls were being blocked by browser CORS policy.
**How I corrected it:** Added explicit origins, methods, and headers to CORSMiddleware configuration in main.py.

### Error 2 — Test database isolation issue
**What AI did:** Created conftest.py but used a shared database fixture without function scope.
**What was wrong:** Tests were sharing state and failing intermittently depending on run order.
**How I corrected it:** Added scope="function" to all fixtures and ensured tables are dropped and recreated between each test.

### Error 3 — Pydantic v2 validator syntax
**What AI did:** Used @validator decorator from Pydantic v1 syntax.
**What was wrong:** Pydantic v2 requires @field_validator with different method signatures.
**How I corrected it:** Updated all validators to use @field_validator with @classmethod and correct v2 syntax.
