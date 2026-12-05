"""
Pydantic schemas for Case operations.
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.case import CaseStatus, CaseType


# ── Base ────────────────────────────────────────────────────────────────────

class CaseBase(BaseModel):
    case_number: str = Field(..., min_length=1, max_length=60, description="Unique case identifier")
    title: str = Field(..., min_length=1, max_length=300)
    description: Optional[str] = None
    case_type: CaseType = CaseType.civil
    status: CaseStatus = CaseStatus.open
    court_name: Optional[str] = Field(None, max_length=250)
    judge_name: Optional[str] = Field(None, max_length=150)
    filing_date: Optional[datetime] = None
    closing_date: Optional[datetime] = None
    client_id: int
    lawyer_id: int


# ── Create / Update ────────────────────────────────────────────────────────

class CaseCreate(CaseBase):
    pass


class CaseUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=300)
    description: Optional[str] = None
    case_type: Optional[CaseType] = None
    status: Optional[CaseStatus] = None
    court_name: Optional[str] = Field(None, max_length=250)
    judge_name: Optional[str] = Field(None, max_length=150)
    closing_date: Optional[datetime] = None
    lawyer_id: Optional[int] = None


# ── Response ────────────────────────────────────────────────────────────────

class CaseResponse(CaseBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
