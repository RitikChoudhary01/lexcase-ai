"""
Hearing management service — business logic for court hearing operations.
"""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.hearing import Hearing
from app.schemas.hearing import HearingCreate, HearingUpdate

logger = logging.getLogger(__name__)


def list_hearings(
    db: Session,
    *,
    skip: int = 0,
    limit: int = 50,
    upcoming: bool = False,
    case_id: int | None = None,
):
    """List hearings with optional upcoming and case_id filters."""
    query = db.query(Hearing)
    if case_id:
        query = query.filter(Hearing.case_id == case_id)
    if upcoming:
        query = query.filter(Hearing.hearing_date >= datetime.now(timezone.utc))
    return query.order_by(Hearing.hearing_date).offset(skip).limit(limit).all()


def get_upcoming_hearings(db: Session, *, days: int = 7) -> list[Hearing]:
    """Get hearings in the next N days."""
    now = datetime.now(timezone.utc)
    cutoff = now + timedelta(days=days)
    return (
        db.query(Hearing)
        .filter(Hearing.hearing_date >= now, Hearing.hearing_date <= cutoff)
        .order_by(Hearing.hearing_date)
        .all()
    )


def get_hearing(db: Session, hearing_id: int) -> Hearing:
    """Get a single hearing by ID, or raise 404."""
    hearing = db.query(Hearing).filter(Hearing.id == hearing_id).first()
    if not hearing:
        raise HTTPException(status_code=404, detail="Hearing not found")
    return hearing


def create_hearing(db: Session, hearing_in: HearingCreate) -> Hearing:
    """Create a new hearing."""
    hearing = Hearing(**hearing_in.model_dump())
    db.add(hearing)
    db.commit()
    db.refresh(hearing)
    logger.info("Created hearing '%s' (id=%d)", hearing.title, hearing.id)
    return hearing


def update_hearing(db: Session, hearing_id: int, hearing_in: HearingUpdate) -> Hearing:
    """Update an existing hearing."""
    hearing = get_hearing(db, hearing_id)
    update_data = hearing_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(hearing, field, value)
    db.commit()
    db.refresh(hearing)
    logger.info("Updated hearing '%s' (id=%d)", hearing.title, hearing.id)
    return hearing


def delete_hearing(db: Session, hearing_id: int) -> None:
    """Delete a hearing."""
    hearing = get_hearing(db, hearing_id)
    title = hearing.title
    db.delete(hearing)
    db.commit()
    logger.info("Deleted hearing '%s' (id=%d)", title, hearing_id)
