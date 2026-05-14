_APPLICATION = {
    "applicant_name": "Jane Doe",
    "email": "jane@example.com",
    "years_experience": 3,
    "cv_summary": "Experienced Python developer with a focus on backend systems.",
}


def test_apply_success(client, sample_job):
    job_id = sample_job["id"]
    response = client.post(f"/api/jobs/{job_id}/apply", json=_APPLICATION)
    assert response.status_code == 201
    data = response.json()
    assert data["current_status"] == "pending"
    assert len(data["status_history"]) == 1
    assert data["status_history"][0]["to_status"] == "pending"


def test_duplicate_application_blocked(client, sample_job):
    job_id = sample_job["id"]
    first = client.post(f"/api/jobs/{job_id}/apply", json=_APPLICATION)
    assert first.status_code == 201
    second = client.post(f"/api/jobs/{job_id}/apply", json=_APPLICATION)
    assert second.status_code == 409


def test_apply_to_closed_job(client, sample_job):
    job_id = sample_job["id"]
    client.patch(f"/api/jobs/{job_id}/close")
    response = client.post(f"/api/jobs/{job_id}/apply", json=_APPLICATION)
    assert response.status_code == 409


def test_status_workflow_valid(client, sample_job):
    job_id = sample_job["id"]
    apply_resp = client.post(f"/api/jobs/{job_id}/apply", json=_APPLICATION)
    assert apply_resp.status_code == 201
    app_id = apply_resp.json()["id"]

    # pending → shortlisted
    resp = client.patch(
        f"/api/applications/{app_id}/status",
        json={"new_status": "shortlisted", "note": "Strong profile"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["current_status"] == "shortlisted"
    assert len(data["status_history"]) == 2

    # shortlisted → offered
    resp = client.patch(
        f"/api/applications/{app_id}/status",
        json={"new_status": "offered", "note": "Offer extended"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["current_status"] == "offered"
    assert len(data["status_history"]) == 3


def test_status_workflow_invalid_transition(client, sample_job):
    job_id = sample_job["id"]
    apply_resp = client.post(f"/api/jobs/{job_id}/apply", json=_APPLICATION)
    assert apply_resp.status_code == 201
    app_id = apply_resp.json()["id"]

    # pending → shortlisted (valid)
    client.patch(
        f"/api/applications/{app_id}/status",
        json={"new_status": "shortlisted", "note": "Looking good"},
    )

    # shortlisted → pending (invalid — no backwards transition allowed)
    resp = client.patch(
        f"/api/applications/{app_id}/status",
        json={"new_status": "pending", "note": "Going back"},
    )
    assert resp.status_code == 422
    assert "Cannot transition" in resp.json()["detail"]
