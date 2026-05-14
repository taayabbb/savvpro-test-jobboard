def test_stats_endpoint(client, sample_job_payload):
    resp1 = client.post("/api/jobs", json=sample_job_payload)
    resp2 = client.post("/api/jobs", json={**sample_job_payload, "title": "Job Two"})
    assert resp1.status_code == 201
    assert resp2.status_code == 201
    job1_id = resp1.json()["id"]

    client.post(
        f"/api/jobs/{job1_id}/apply",
        json={
            "applicant_name": "Jane Doe",
            "email": "jane@example.com",
            "years_experience": 3,
            "cv_summary": "Experienced backend developer.",
        },
    )

    response = client.get("/api/stats")
    assert response.status_code == 200
    data = response.json()
    assert data["total_jobs"] == 2
    assert data["total_applications"] == 1
    assert data["open_jobs"] == 2
    assert data["avg_applications_per_job"] == 0.5
