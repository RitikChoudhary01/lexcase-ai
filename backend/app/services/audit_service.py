"""
Audit logging service — records sensitive actions for compliance & debugging.
"""
from __future__ import annotations

import logging
from typing import Optional

from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog

logger = logging.getLogger(__name__)


def log_action(
    db: Session,
    user_id: int,
    action: str,
    *,
    resource_type: Optional[str] = None,
    resource_id: Optional[int] = None,
    details: Optional[str] = None,
) -> None:
    """Create an audit log entry for a sensitive action."""
    entry = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details,
    )
    db.add(entry)
    # Note: caller should commit alongside the triggering operation
    try:
        db.commit()
    except Exception as exc:
        db.rollback()
        logger.error("Failed to write audit log: %s", exc)
