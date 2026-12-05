"""
Case CRUD endpoint tests.
"""
import pytest


def test_create_case(client, registered_lawyer, sample_client):
    response = client.post("/api/v1/cases/", json={
        "case_number": "CASE-CRUD-001",
        "title": "CRUD Test Case",
        "description": "Testing case creation",
        "case_type": "criminal",
        "status": "open",
        "court_name": "High Court",
        "client_id": sample_client["id"],
        "lawyer_id": registered_lawyer["user"]["id"],
    }, headers=registered_lawyer["headers"])
    assert response.status_code == 201
    data = response.json()
    assert data["case_number"] == "CASE-CRUD-001"
    assert data["title"] == "CRUD Test Case"
    assert data["case_type"] == "criminal"


def test_create_duplicate_case_number(client, registered_lawyer, sample_client):
    # First create
    client.post("/api/v1/cases/", json={
        "case_number": "CASE-DUP-001",
        "title": "Dup Case 1",
        "client_id": sample_client["id"],
        "lawyer_id": registered_lawyer["user"]["id"],
    }, headers=registered_lawyer["headers"])
    # Duplicate
    response = client.post("/api/v1/cases/", json={
        "case_number": "CASE-DUP-001",
        "title": "Dup Case 2",
        "client_id": sample_client["id"],
        "lawyer_id": registered_lawyer["user"]["id"],
    }, headers=registered_lawyer["headers"])
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]


def test_list_cases(client, registered_lawyer):
    response = client.get("/api/v1/cases/", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_list_cases_with_status_filter(client, registered_lawyer):
    response = client.get("/api/v1/cases/?status=open", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    for case in response.json():
        assert case["status"] == "open"


def test_get_case_by_id(client, registered_lawyer, sample_case):
    response = client.get(f"/api/v1/cases/{sample_case['id']}", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert response.json()["id"] == sample_case["id"]


def test_get_case_not_found(client, registered_lawyer):
    response = client.get("/api/v1/cases/99999", headers=registered_lawyer["headers"])
    assert response.status_code == 404


def test_update_case(client, registered_lawyer, sample_case):
    response = client.put(f"/api/v1/cases/{sample_case['id']}", json={
        "status": "in_progress",
        "description": "Updated description",
    }, headers=registered_lawyer["headers"])
    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"
    assert response.json()["description"] == "Updated description"


def test_delete_case_requires_admin(client, registered_lawyer, sample_client):
    # Create a case to delete
    create_resp = client.post("/api/v1/cases/", json={
        "case_number": "CASE-DEL-001",
        "title": "Case to Delete",
        "client_id": sample_client["id"],
        "lawyer_id": registered_lawyer["user"]["id"],
    }, headers=registered_lawyer["headers"])
    case_id = create_resp.json()["id"]

    # Lawyer cannot delete
    response = client.delete(f"/api/v1/cases/{case_id}", headers=registered_lawyer["headers"])
    assert response.status_code == 403


def test_delete_case_as_admin(client, registered_admin, registered_lawyer, sample_client):
    # Create a case to delete
    create_resp = client.post("/api/v1/cases/", json={
        "case_number": "CASE-DEL-002",
        "title": "Admin Delete Case",
        "client_id": sample_client["id"],
        "lawyer_id": registered_lawyer["user"]["id"],
    }, headers=registered_lawyer["headers"])
    case_id = create_resp.json()["id"]

    # Admin can delete
    response = client.delete(f"/api/v1/cases/{case_id}", headers=registered_admin["headers"])
    assert response.status_code == 204
