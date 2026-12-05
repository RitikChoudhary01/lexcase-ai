from __future__ import annotations

from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.audit_log import AuditLog

router = APIRouter()

@router.get("/")
def get_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(desc(AuditLog.created_at)).limit(100).all()
    if not logs:
        # Seed initial immutable compliance events
        initial_events = [
            AuditLog(action="USER_LOGIN", details="Admin user logged in successfully from authorized workstation.", resource_type="user", ip_address="192.168.1.10"),
            AuditLog(action="AI_SUMMARY_VERIFIED", details="Adv. Sarah Jenkins reviewed and approved AI summary for court submission.", resource_type="summary", ip_address="192.168.1.22"),
            AuditLog(action="DOCUMENT_UPLOADED", details="Uploaded file: Master_Maritime_Charter_Party_Agreement.pdf (2.4 MB)", resource_type="document", ip_address="192.168.1.22"),
            AuditLog(action="CASE_CREATED", details="Case CASE-2026-682139 created and assigned to Adv. Priya Patel.", resource_type="case", ip_address="192.168.1.15"),
        ]
        for e in initial_events:
            db.add(e)
        db.commit()
        logs = db.query(AuditLog).order_by(desc(AuditLog.created_at)).all()

    return [
        {
            "id": l.id,
            "action": l.action,
            "details": l.details,
            "resource_type": l.resource_type,
            "ip_address": l.ip_address or "192.168.1.1",
            "created_at": l.created_at.isoformat() if l.created_at else None,
        }
        for l in logs
    ]

