"""
Case management service — business logic for legal case CRUD operations.
"""
from __future__ import annotations

import logging

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.case import Case
from app.schemas.case import CaseCreate, CaseUpdate

logger = logging.getLogger(__name__)


def list_cases(
    db: Session,
    *,
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
    user=None,
):
    """
    List cases with optional status filter and role-based scoping.

    - Admins see all cases.
    - Lawyers see only their assigned cases.
    """
    query = db.query(Case)
    if status:
        query = query.filter(Case.status == status)
    if user and user.role.value == "lawyer":
        query = query.filter(Case.lawyer_id == user.id)
    return query.order_by(Case.created_at.desc()).offset(skip).limit(limit).all()


def get_case(db: Session, case_id: int) -> Case:
    """Get a single case by ID, or raise 404."""
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case


def create_case(db: Session, case_in: CaseCreate) -> Case:
    """Create a new case after validating case number uniqueness."""
    existing = db.query(Case).filter(Case.case_number == case_in.case_number).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail=f"Case number '{case_in.case_number}' already exists",
        )
    case = Case(**case_in.model_dump())
    db.add(case)
    db.commit()
    db.refresh(case)
    logger.info("Created case %s (id=%d)", case.case_number, case.id)
    return case


def update_case(db: Session, case_id: int, case_in: CaseUpdate) -> Case:
    """Update an existing case with partial data."""
    case = get_case(db, case_id)
    update_data = case_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(case, field, value)
    db.commit()
    db.refresh(case)
    logger.info("Updated case %s (id=%d)", case.case_number, case.id)
    return case


def delete_case(db: Session, case_id: int) -> None:
    """Delete a case and cascade-delete hearings and documents."""
    case = get_case(db, case_id)
    case_number = case.case_number
    db.delete(case)
    db.commit()
    logger.info("Deleted case %s (id=%d)", case_number, case_id)
