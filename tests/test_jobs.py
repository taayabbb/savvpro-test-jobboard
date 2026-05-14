from datetime import date, timedelta


def test_create_job_success(client, sample_job_payload):
    response = client.post("/api/jobs", json=sample_job_payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == sample_job_payload["title"]
    assert data["department"] == sample_job_payload["department"]
    assert data["location"] == sample_job_payload["location"]
    assert data["salary_min"] == sample_job_payload["salary_min"]
    assert data["salary_max"] == sample_job_payload["salary_max"]
    assert data["required_skills"] == sample_job_payload["required_skills"]
    assert data["is_closed"] is False
    assert "id" in data
    assert "created_at" in data


def test_create_job_salary_validation(client, sample_job_payload):
    sample_job_payload["salary_min"] = 120000
    sample_job_payload["salary_max"] = 80000
    response = client.post("/api/jobs", json=sample_job_payload)
    assert response.status_code == 422
    data = response.json()
    assert "error" in data
    assert "salary" in data["error"].lower()


def test_job_pagination(client, sample_job_payload):
    for i in range(15):
        payload = {**sample_job_payload, "title": f"Job {i + 1}"}
        resp = client.post("/api/jobs", json=payload)
        assert resp.status_code == 201

    response = client.get("/api/jobs?page=2&per_page=5")
    assert response.status_code == 200
    data = response.json()
    assert data["total_count"] == 15
    assert data["page"] == 2
    assert data["per_page"] == 5
    assert len(data["results"]) == 5


def test_filter_by_department(client, sample_job_payload):
    eng_payload = {**sample_job_payload, "department": "Engineering"}
    mkt_payload = {**sample_job_payload, "department": "Marketing"}
    client.post("/api/jobs", json=eng_payload)
    client.post("/api/jobs", json=eng_payload)
    client.post("/api/jobs", json=mkt_payload)

    response = client.get("/api/jobs?department=Engineering")
    assert response.status_code == 200
    data = response.json()
    assert data["total_count"] == 2
    assert all(job["department"] == "Engineering" for job in data["results"])


def test_closed_jobs_excluded(client, sample_job):
    job_id = sample_job["id"]

    close_resp = client.patch(f"/api/jobs/{job_id}/close")
    assert close_resp.status_code == 200
    assert close_resp.json()["is_closed"] is True

    # Closed job must not appear in default listing
    response = client.get("/api/jobs")
    assert response.status_code == 200
    ids = [j["id"] for j in response.json()["results"]]
    assert job_id not in ids

    # With include_closed=true it must appear
    response = client.get("/api/jobs?include_closed=true")
    assert response.status_code == 200
    ids = [j["id"] for j in response.json()["results"]]
    assert job_id in ids
