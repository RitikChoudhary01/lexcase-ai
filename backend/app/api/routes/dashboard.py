"""
Dashboard analytics routes — aggregated statistics for the frontend dashboard.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.services.analytics_service import (
    get_case_status_breakdown,
    get_lawyer_workload,
    get_stats,
    get_upcoming_hearings,
)

router = APIRouter()


@router.get("/stats")
def dashboard_stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """High-level dashboard statistics."""
    return get_stats(db)


@router.get("/case-status")
def case_status_breakdown(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Case counts grouped by status — for pie/bar chart."""
    return get_case_status_breakdown(db)


@router.get("/hearings")
def upcoming_hearings_list(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Upcoming hearings in next N days — for calendar chart."""
    return get_upcoming_hearings(db, days)


@router.get("/workload")
def lawyer_workload(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Active cases per lawyer — for workload bar chart."""
    return get_lawyer_workload(db)
