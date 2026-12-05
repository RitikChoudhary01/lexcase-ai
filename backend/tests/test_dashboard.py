"""
Dashboard analytics endpoint tests.
"""
import pytest


def test_dashboard_stats(client, registered_lawyer):
    response = client.get("/api/v1/dashboard/stats", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    data = response.json()
    assert "total_cases" in data
    assert "open_cases" in data
    assert "in_progress_cases" in data
    assert "total_clients" in data
    assert "total_documents" in data
    assert "upcoming_hearings" in data
    # Values should be non-negative integers
    for key, value in data.items():
        assert isinstance(value, int)
        assert value >= 0


def test_case_status_breakdown(client, registered_lawyer):
    response = client.get("/api/v1/dashboard/case-status", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    for item in data:
        assert "status" in item
        assert "count" in item
        assert isinstance(item["count"], int)


def test_upcoming_hearings_dashboard(client, registered_lawyer):
    response = client.get("/api/v1/dashboard/hearings?days=30", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    for item in data:
        assert "id" in item
        assert "title" in item
        assert "hearing_date" in item
        assert "case_id" in item
        assert "status" in item


def test_lawyer_workload(client, registered_lawyer):
    response = client.get("/api/v1/dashboard/workload", headers=registered_lawyer["headers"])
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    for item in data:
        assert "lawyer_id" in item
        assert "lawyer_name" in item
        assert "active_cases" in item


def test_dashboard_requires_auth(client):
    response = client.get("/api/v1/dashboard/stats")
    assert response.status_code == 401
