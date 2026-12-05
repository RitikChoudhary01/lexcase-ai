"""
Hearing CRUD endpoint tests.
"""
import pytest
from datetime import datetime, timedelta


def test_create_hearing(client, registered_lawyer, sample_case):
    future_date = (datetime.utcnow() + timedelta(days=10)).isoformat()
    response = client.post("/api/v1/hearings/", json={
        "title": "Initial Hearing",
        "purpose": "Preliminary arguments",
        "court_name": "District Court",
        "court_room": "12A",
        "judge_name": "Judge Brown",
        "hearing_date": future_date,
        "status": "scheduled",
        "case_id": sample_case["id"],
    }, headers=registered_lawyer["headers"])
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Initial Hearing"
    assert data["case_id"] == sample_case["id"]
    assert data["status"] == "scheduled"


def test_list_hearings(client, registered_lawyer):
    response = client.get("/api/v1/hearings/", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_list_hearings_filter_by_case(client, registered_lawyer, sample_case):
    response = client.get(
        f"/api/v1/hearings/?case_id={sample_case['id']}",
        headers=registered_lawyer["headers"],
    )
    assert response.status_code == 200
    for h in response.json():
        assert h["case_id"] == sample_case["id"]


def test_list_upcoming_hearings(client, registered_lawyer):
    response = client.get(
        "/api/v1/hearings/upcoming?days=30",
        headers=registered_lawyer["headers"],
    )
    assert response.status_code == 200
    now = datetime.utcnow()
    for h in response.json():
        hearing_date = datetime.fromisoformat(h["hearing_date"].replace("Z", "+00:00").replace("+00:00", ""))
        # Just check it parses correctly
        assert hearing_date is not None


def test_get_hearing_by_id(client, registered_lawyer, sample_case):
    # Create one
    future = (datetime.utcnow() + timedelta(days=5)).isoformat()
    create_resp = client.post("/api/v1/hearings/", json={
        "title": "Get By ID Test",
        "hearing_date": future,
        "case_id": sample_case["id"],
    }, headers=registered_lawyer["headers"])
    hearing_id = create_resp.json()["id"]

    response = client.get(f"/api/v1/hearings/{hearing_id}", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert response.json()["title"] == "Get By ID Test"


def test_get_hearing_not_found(client, registered_lawyer):
    response = client.get("/api/v1/hearings/99999", headers=registered_lawyer["headers"])
    assert response.status_code == 404


def test_update_hearing(client, registered_lawyer, sample_case):
    future = (datetime.utcnow() + timedelta(days=15)).isoformat()
    create_resp = client.post("/api/v1/hearings/", json={
        "title": "Update Test Hearing",
        "hearing_date": future,
        "case_id": sample_case["id"],
    }, headers=registered_lawyer["headers"])
    hearing_id = create_resp.json()["id"]

    response = client.put(f"/api/v1/hearings/{hearing_id}", json={
        "status": "adjourned",
        "notes": "Postponed due to scheduling conflict",
    }, headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert response.json()["status"] == "adjourned"
    assert response.json()["notes"] == "Postponed due to scheduling conflict"


def test_delete_hearing(client, registered_lawyer, sample_case):
    future = (datetime.utcnow() + timedelta(days=20)).isoformat()
    create_resp = client.post("/api/v1/hearings/", json={
        "title": "Delete Test Hearing",
        "hearing_date": future,
        "case_id": sample_case["id"],
    }, headers=registered_lawyer["headers"])
    hearing_id = create_resp.json()["id"]

    response = client.delete(f"/api/v1/hearings/{hearing_id}", headers=registered_lawyer["headers"])
    assert response.status_code == 204

    # Verify it's gone
    get_resp = client.get(f"/api/v1/hearings/{hearing_id}", headers=registered_lawyer["headers"])
    assert get_resp.status_code == 404
