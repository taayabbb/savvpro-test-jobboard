import sys
import os

# Add backend directory to path so bare imports (database, models, etc.) resolve
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

import pytest
from datetime import date, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

from sqlalchemy.pool import StaticPool

from database import Base, get_db
from main import app
import models  # ensure all ORM classes are registered in Base.metadata before create_all


@pytest.fixture
def db_engine():
    """Fresh in-memory SQLite engine per test with all tables created.

    StaticPool is required so that every session shares the single in-memory
    connection — without it each new connection gets a blank database.
    """
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db_session(db_engine):
    """SQLAlchemy session bound to the test engine (for direct DB assertions)."""
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db_engine):
    """TestClient with get_db overridden to use the isolated in-memory DB.

    A new session is created for every request, mirroring the real get_db lifecycle
    and allowing commits between requests to be visible to subsequent requests.
    """
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def sample_job_payload():
    return {
        "title": "Software Engineer",
        "department": "Engineering",
        "description": "Build great products with a passionate team.",
        "location": "remote",
        "salary_min": 80000,
        "salary_max": 120000,
        "required_skills": ["Python", "FastAPI"],
        "deadline": (date.today() + timedelta(days=30)).isoformat(),
    }


@pytest.fixture
def sample_job(client, sample_job_payload):
    """Creates a sample job via the API and returns the response body."""
    response = client.post("/api/jobs", json=sample_job_payload)
    assert response.status_code == 201
    return response.json()
