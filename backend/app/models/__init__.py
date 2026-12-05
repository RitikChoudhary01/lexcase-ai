"""
SQLAlchemy model registry — importing here ensures all models are discovered
by ``Base.metadata.create_all()``.
"""
from app.models.user import User
from app.models.client import Client
from app.models.case import Case
from app.models.hearing import Hearing
from app.models.document import Document
from app.models.summary import Summary
from app.models.audit_log import AuditLog

__all__ = ["User", "Client", "Case", "Hearing", "Document", "Summary", "AuditLog"]
