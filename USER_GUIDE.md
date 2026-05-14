# User Guide — JobBoard Pro

## Feature 1 — Post a Job Listing

curl -X POST http://localhost:8000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Senior Software Engineer",
    "department": "Engineering",
    "description": "Build and maintain our core platform",
    "location": "remote",
    "salary_min": 80000,
    "salary_max": 120000,
    "required_skills": ["Python", "FastAPI", "PostgreSQL"],
    "max_applicants": 50,
    "deadline": "2026-12-31"
  }'

## Feature 2 — Browse and Search Jobs

# All open jobs
curl http://localhost:8000/api/jobs

# Filter by department and location with pagination
curl "http://localhost:8000/api/jobs?department=Engineering&location=remote&page=1&per_page=5"

# Filter by skill
curl "http://localhost:8000/api/jobs?skill=Python"

# Include closed listings
curl "http://localhost:8000/api/jobs?include_closed=true"

## Feature 3 — Apply to a Job

curl -X POST http://localhost:8000/api/jobs/1/apply \
  -H "Content-Type: application/json" \
  -d '{
    "applicant_name": "Jane Smith",
    "email": "jane@example.com",
    "years_experience": 5,
    "cv_summary": "Experienced full-stack developer with 5 years building scalable APIs",
    "linkedin_url": "https://linkedin.com/in/janesmith"
  }'

## Feature 4 — Application Status Workflow

# Move to shortlisted
curl -X PATCH http://localhost:8000/api/applications/1/status \
  -H "Content-Type: application/json" \
  -d '{"new_status": "shortlisted", "note": "Strong technical background"}'

# Move to offered
curl -X PATCH http://localhost:8000/api/applications/1/status \
  -H "Content-Type: application/json" \
  -d '{"new_status": "offered", "note": "Excellent interview performance"}'

# Reject at any stage
curl -X PATCH http://localhost:8000/api/applications/1/status \
  -H "Content-Type: application/json" \
  -d '{"new_status": "rejected", "note": "Position filled internally"}'

# View applications filtered by status
curl "http://localhost:8000/api/jobs/1/applications?status=shortlisted"

## Feature 5 — Analytics

curl http://localhost:8000/api/stats

# Sample response:
# {
#   "total_jobs": 10,
#   "open_jobs": 8,
#   "closed_jobs": 2,
#   "total_applications": 45,
#   "avg_applications_per_job": 4.5,
#   "top_department": "Engineering"
# }

## Feature 6 — Close a Job Listing

curl -X PATCH http://localhost:8000/api/jobs/1/close

# All pending applications are automatically rejected with note:
# "Job listing closed by hiring manager."
