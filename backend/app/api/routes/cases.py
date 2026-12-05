"""
Case management routes — CRUD operations for legal cases.
"""
from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.schemas.case import CaseCreate, CaseResponse, CaseUpdate
from app.services.audit_service import log_action
from app.services.case_service import (
    create_case,
    delete_case,
    get_case,
    list_cases,
    update_case,
)

router = APIRouter()


@router.get("/", response_model=List[CaseResponse])
def list_cases_route(
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List cases with optional status filter and role-based scoping."""
    return list_cases(db, skip=skip, limit=limit, status=status, user=current_user)


@router.post("/", response_model=CaseResponse, status_code=201)
def create_case_route(
    case_in: CaseCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Create a new legal case."""
    case = create_case(db, case_in)
    log_action(
        db,
        current_user.id,
        "create_case",
        resource_type="case",
        resource_id=case.id,
        details=f"Created case '{case.case_number}'",
    )
    return case


@router.get("/{case_id}", response_model=CaseResponse)
def get_case_route(
    case_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a case by ID."""
    return get_case(db, case_id)


@router.put("/{case_id}", response_model=CaseResponse)
def update_case_route(
    case_id: int,
    case_in: CaseUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Update an existing case."""
    case = update_case(db, case_id, case_in)
    log_action(
        db,
        current_user.id,
        "update_case",
        resource_type="case",
        resource_id=case.id,
        details=f"Updated case '{case.case_number}'",
    )
    return case


@router.delete("/{case_id}", status_code=204)
def delete_case_route(
    case_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin")),
):
    """Delete a case (admin only)."""
    case = get_case(db, case_id)
    case_number = case.case_number
    delete_case(db, case_id)
    log_action(
        db,
        current_user.id,
        "delete_case",
        resource_type="case",
        resource_id=case_id,
        details=f"Deleted case '{case_number}'",
    )
