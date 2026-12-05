"""
Analytics service — business logic for dashboard statistics and charts.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.case import Case, CaseStatus
from app.models.client import Client
from app.models.document import Document
from app.models.hearing import Hearing, HearingStatus
from app.models.user import User


def get_stats(db: Session) -> dict:
    """High-level dashboard statistics."""
    now = datetime.now(timezone.utc)

    total_cases = db.query(Case).count()
    open_cases = db.query(Case).filter(Case.status == CaseStatus.open).count()
    in_progress_cases = db.query(Case).filter(Case.status == CaseStatus.in_progress).count()
    total_clients = db.query(Client).count()
    total_documents = db.query(Document).count()
    upcoming_hearings = (
        db.query(Hearing)
        .filter(
            Hearing.hearing_date >= now,
            Hearing.status == HearingStatus.scheduled,
        )
        .count()
    )

    return {
        "total_cases": total_cases,
        "open_cases": open_cases,
        "in_progress_cases": in_progress_cases,
        "total_clients": total_clients,
        "total_documents": total_documents,
        "upcoming_hearings": upcoming_hearings,
    }


def get_case_status_breakdown(db: Session) -> list[dict]:
    """Case counts grouped by status — for pie/bar chart."""
    results = db.query(Case.status, func.count(Case.id)).group_by(Case.status).all()
    return [{"status": r[0].value if hasattr(r[0], "value") else str(r[0]), "count": r[1]} for r in results]


def get_upcoming_hearings(db: Session, days: int = 30) -> list[dict]:
    """Upcoming hearings in next N days — for calendar chart."""
    now = datetime.now(timezone.utc)
    cutoff = now + timedelta(days=days)
    hearings = (
        db.query(Hearing)
        .filter(Hearing.hearing_date >= now, Hearing.hearing_date <= cutoff)
        .order_by(Hearing.hearing_date)
        .all()
    )
    return [
        {
            "id": h.id,
            "title": h.title,
            "hearing_date": h.hearing_date.isoformat() if h.hearing_date else None,
            "case_id": h.case_id,
            "status": h.status.value if hasattr(h.status, "value") else str(h.status),
        }
        for h in hearings
    ]


def get_lawyer_workload(db: Session) -> list[dict]:
    """Active cases per lawyer — for workload bar chart."""
    results = (
        db.query(User.id, User.full_name, func.count(Case.id))
        .join(Case, Case.lawyer_id == User.id)
        .filter(Case.status.in_([CaseStatus.open, CaseStatus.in_progress]))
        .group_by(User.id, User.full_name)
        .all()
    )
    return [
        {"lawyer_id": r[0], "lawyer_name": r[1], "active_cases": r[2]}
        for r in results
    ]
