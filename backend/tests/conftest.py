"""
Shared test fixtures for the Legal Case Management System test suite.

Each test session uses a dedicated SQLite database that is created before
and torn down after the session to ensure clean, isolated state.
"""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.database import Base, get_db
import app.models  # noqa: F401 — register all models

# ── Test database configuration ─────────────────────────────────────────────

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./test.db"

test_engine = create_engine(
    SQLALCHEMY_TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


def _override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = _override_get_db


# ── Fixtures ────────────────────────────────────────────────────────────────


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    """Create all tables at session start, drop at session end."""
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture(scope="session")
def client():
    """FastAPI test client."""
    return TestClient(app)


@pytest.fixture(scope="session")
def db_session():
    """Raw DB session for test data setup / assertions."""
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session")
def registered_lawyer(client):
    """Register and login a lawyer user; returns user dict, token, and headers."""
    resp = client.post("/api/v1/auth/register", json={
        "full_name": "Test Lawyer",
        "email": "testlawyer@test.com",
        "password": "lawyerpass123",
        "role": "lawyer",
    })
    assert resp.status_code == 201, f"Registration failed: {resp.json()}"

    login_resp = client.post("/api/v1/auth/login", data={
        "username": "testlawyer@test.com",
        "password": "lawyerpass123",
    })
    assert login_resp.status_code == 200
    token = login_resp.json()["access_token"]

    return {
        "user": resp.json(),
        "token": token,
        "headers": {"Authorization": f"Bearer {token}"},
    }


@pytest.fixture(scope="session")
def registered_admin(client):
    """Register and login an admin user; returns user dict, token, and headers."""
    resp = client.post("/api/v1/auth/register", json={
        "full_name": "Test Admin",
        "email": "testadmin@test.com",
        "password": "adminpass123",
        "role": "admin",
    })
    assert resp.status_code == 201, f"Registration failed: {resp.json()}"

    login_resp = client.post("/api/v1/auth/login", data={
        "username": "testadmin@test.com",
        "password": "adminpass123",
    })
    assert login_resp.status_code == 200
    token = login_resp.json()["access_token"]

    return {
        "user": resp.json(),
        "token": token,
        "headers": {"Authorization": f"Bearer {token}"},
    }


@pytest.fixture(scope="session")
def sample_client(client, registered_lawyer):
    """Create and return a sample client."""
    resp = client.post("/api/v1/clients/", json={
        "full_name": "Sample Client",
        "email": "sample@client.com",
        "phone": "+1234567890",
        "address": "123 Test Street",
    }, headers=registered_lawyer["headers"])
    assert resp.status_code == 201, f"Client creation failed: {resp.json()}"
    return resp.json()


@pytest.fixture(scope="session")
def sample_case(client, registered_lawyer, sample_client):
    """Create and return a sample case."""
    resp = client.post("/api/v1/cases/", json={
        "case_number": "CASE-TEST-001",
        "title": "Test Case vs State",
        "description": "A test case for automated testing",
        "case_type": "civil",
        "status": "open",
        "court_name": "Test District Court",
        "judge_name": "Judge Test",
        "client_id": sample_client["id"],
        "lawyer_id": registered_lawyer["user"]["id"],
    }, headers=registered_lawyer["headers"])
    assert resp.status_code == 201, f"Case creation failed: {resp.json()}"
    return resp.json()
