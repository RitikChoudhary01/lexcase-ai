"""
Hearing management routes — CRUD operations for court hearings.
"""
from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.schemas.hearing import HearingCreate, HearingResponse, HearingUpdate
from app.services.audit_service import log_action
from app.services.hearing_service import (
    create_hearing,
    delete_hearing,
    get_hearing,
    list_hearings,
    update_hearing,
)

router = APIRouter()


@router.get("/", response_model=List[HearingResponse])
def list_hearings_route(
    skip: int = 0,
    limit: int = 50,
    upcoming: bool = False,
    case_id: int | None = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List hearings with optional upcoming and case_id filters."""
    return list_hearings(db, skip=skip, limit=limit, upcoming=upcoming, case_id=case_id)


@router.get("/upcoming", response_model=List[HearingResponse])
def upcoming_hearings_route(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get hearings in the next N days."""
    from app.services.hearing_service import get_upcoming_hearings
    return get_upcoming_hearings(db, days=days)


@router.post("/", response_model=HearingResponse, status_code=201)
def create_hearing_route(
    hearing_in: HearingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Schedule a new court hearing."""
    hearing = create_hearing(db, hearing_in)
    log_action(
        db,
        current_user.id,
        "create_hearing",
        resource_type="hearing",
        resource_id=hearing.id,
        details=f"Scheduled hearing '{hearing.title}'",
    )
    return hearing


@router.get("/{hearing_id}", response_model=HearingResponse)
def get_hearing_route(
    hearing_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a hearing by ID."""
    return get_hearing(db, hearing_id)


@router.put("/{hearing_id}", response_model=HearingResponse)
def update_hearing_route(
    hearing_id: int,
    hearing_in: HearingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Update an existing hearing."""
    hearing = update_hearing(db, hearing_id, hearing_in)
    log_action(
        db,
        current_user.id,
        "update_hearing",
        resource_type="hearing",
        resource_id=hearing.id,
        details=f"Updated hearing '{hearing.title}'",
    )
    return hearing


@router.delete("/{hearing_id}", status_code=204)
def delete_hearing_route(
    hearing_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Delete a hearing."""
    hearing = get_hearing(db, hearing_id)
    title = hearing.title
    delete_hearing(db, hearing_id)
    log_action(
        db,
        current_user.id,
        "delete_hearing",
        resource_type="hearing",
        resource_id=hearing_id,
        details=f"Deleted hearing '{title}'",
    )
