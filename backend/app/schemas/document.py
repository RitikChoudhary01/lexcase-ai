"""
Pydantic schemas for Document and Summary operations.
"""
from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


# ── Document Response ───────────────────────────────────────────────────────

class DocumentResponse(BaseModel):
    id: int
    original_filename: str
    stored_filename: str
    storage_url: str
    file_type: Optional[str] = None
    file_size: Optional[int] = None
    version: int
    description: Optional[str] = None
    tags: Optional[str] = None
    case_id: int
    uploaded_by: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Summary ─────────────────────────────────────────────────────────────────

class SummaryBase(BaseModel):
    document_type: Optional[str] = None
    summary_text: str
    key_points: Optional[List[str]] = Field(default_factory=list)
    important_dates: Optional[List[str]] = Field(default_factory=list)
    parties: Optional[List[str]] = Field(default_factory=list)
    action_items: Optional[List[str]] = Field(default_factory=list)
    ai_model: Optional[str] = None
    ai_generated: bool = True
    human_verified: bool = False


class SummaryResponse(SummaryBase):
    id: int
    document_id: int
    verified_by: Optional[int] = None
    verification_notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class SummaryVerify(BaseModel):
    human_verified: bool
    verification_notes: Optional[str] = Field(None, max_length=2000)
