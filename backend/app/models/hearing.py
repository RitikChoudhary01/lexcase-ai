"""
Hearing model — represents a scheduled court hearing.
"""
from __future__ import annotations

import enum

from sqlalchemy import Boolean, Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class HearingStatus(str, enum.Enum):
    scheduled = "scheduled"
    completed = "completed"
    adjourned = "adjourned"
    cancelled = "cancelled"


class Hearing(Base):
    __tablename__ = "hearings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(250), nullable=False)
    purpose = Column(Text)
    court_name = Column(String(250))
    court_room = Column(String(60))
    judge_name = Column(String(150))
    hearing_date = Column(DateTime(timezone=True), nullable=False)
    status = Column(Enum(HearingStatus), default=HearingStatus.scheduled)
    notes = Column(Text)
    reminder_sent = Column(Boolean, default=False)

    # ── Foreign Key ──────────────────────────────────────────────────────────
    case_id = Column(Integer, ForeignKey("cases.id", ondelete="CASCADE"), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # ── Relationships ────────────────────────────────────────────────────────
    case = relationship("Case", back_populates="hearings")

    def __repr__(self) -> str:
        return f"<Hearing id={self.id} date={self.hearing_date} status={self.status.value!r}>"
