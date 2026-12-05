"""
Pydantic schemas for Hearing operations.
"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.hearing import HearingStatus


# ── Base ────────────────────────────────────────────────────────────────────

class HearingBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=250)
    purpose: Optional[str] = None
    court_name: Optional[str] = Field(None, max_length=250)
    court_room: Optional[str] = Field(None, max_length=60)
    judge_name: Optional[str] = Field(None, max_length=150)
    hearing_date: datetime
    status: HearingStatus = HearingStatus.scheduled
    notes: Optional[str] = None
    case_id: int


# ── Create / Update ────────────────────────────────────────────────────────

class HearingCreate(HearingBase):
    pass


class HearingUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=250)
    purpose: Optional[str] = None
    court_name: Optional[str] = Field(None, max_length=250)
    court_room: Optional[str] = Field(None, max_length=60)
    judge_name: Optional[str] = Field(None, max_length=150)
    hearing_date: Optional[datetime] = None
    status: Optional[HearingStatus] = None
    notes: Optional[str] = None


# ── Response ────────────────────────────────────────────────────────────────

class HearingResponse(HearingBase):
    id: int
    reminder_sent: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
