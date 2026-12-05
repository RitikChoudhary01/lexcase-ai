"""
Core tests — health check, authentication, registration.
"""
from __future__ import annotations

import pytest


class TestHealthEndpoints:
    """Verify health and root endpoints."""

    def test_health_check(self, client):
        resp = client.get("/health")
        assert resp.status_code == 200
        assert resp.json()["status"] == "healthy"

    def test_root_endpoint(self, client):
        resp = client.get("/")
        assert resp.status_code == 200
        data = resp.json()
        assert "API is running" in data["message"]
        assert "version" in data


class TestRegistration:
    """Verify user registration flow."""

    def test_register_user(self, client):
        resp = client.post("/api/v1/auth/register", json={
            "full_name": "New User",
            "email": "newuser@test.com",
            "password": "password123",
            "role": "lawyer",
        })
        assert resp.status_code == 201
        data = resp.json()
        assert data["email"] == "newuser@test.com"
        assert data["full_name"] == "New User"
        assert data["role"] == "lawyer"
        assert data["is_active"] is True

    def test_register_duplicate_email(self, client):
        client.post("/api/v1/auth/register", json={
            "full_name": "Dupe User",
            "email": "dupe@test.com",
            "password": "password123",
            "role": "lawyer",
        })
        resp = client.post("/api/v1/auth/register", json={
            "full_name": "Dupe User 2",
            "email": "dupe@test.com",
            "password": "password456",
            "role": "lawyer",
        })
        assert resp.status_code == 400
        assert "already registered" in resp.json()["detail"]


class TestLogin:
    """Verify login and authentication flow."""

    def test_login_success(self, client):
        client.post("/api/v1/auth/register", json={
            "full_name": "Login Test",
            "email": "logintest@test.com",
            "password": "loginpass",
            "role": "lawyer",
        })
        resp = client.post("/api/v1/auth/login", data={
            "username": "logintest@test.com",
            "password": "loginpass",
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"

    def test_login_wrong_password(self, client):
        resp = client.post("/api/v1/auth/login", data={
            "username": "logintest@test.com",
            "password": "wrongpassword",
        })
        assert resp.status_code == 401


class TestUserProfile:
    """Verify user profile and protected routes."""

    def test_get_me(self, client, registered_lawyer):
        resp = client.get("/api/v1/auth/me", headers=registered_lawyer["headers"])
        assert resp.status_code == 200
        assert resp.json()["email"] == "testlawyer@test.com"

    def test_protected_route_without_token(self, client):
        resp = client.get("/api/v1/clients/")
        assert resp.status_code == 401
