"""
API route modules — imported by ``app.main`` for router registration.
"""
from app.api.routes import (
    ai,
    auth,
    cases,
    clients,
    dashboard,
    documents,
    hearings,
)

__all__ = [
    "ai",
    "auth",
    "cases",
    "clients",
    "dashboard",
    "documents",
    "hearings",
]
