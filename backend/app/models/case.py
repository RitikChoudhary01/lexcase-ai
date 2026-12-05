"""
Case model — represents a legal case with full status tracking.
"""
from __future__ import annotations

import enum

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class CaseStatus(str, enum.Enum):
    open = "open"
    in_progress = "in_progress"
    pending = "pending"
    closed = "closed"
    won = "won"
    lost = "lost"


class CaseType(str, enum.Enum):
    civil = "civil"
    criminal = "criminal"
    family = "family"
    corporate = "corporate"
    immigration = "immigration"
    property = "property"
    intellectual_property = "intellectual_property"
    labor = "labor"
    other = "other"


class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    case_number = Column(String(60), unique=True, index=True, nullable=False)
    title = Column(String(300), nullable=False)
    description = Column(Text)
    case_type = Column(Enum(CaseType), default=CaseType.civil)
    status = Column(Enum(CaseStatus), default=CaseStatus.open)
    court_name = Column(String(250))
    judge_name = Column(String(150))
    filing_date = Column(DateTime(timezone=True))
    closing_date = Column(DateTime(timezone=True))

    # ── Foreign Keys ─────────────────────────────────────────────────────────
    client_id = Column(Integer, ForeignKey("clients.id", ondelete="CASCADE"), nullable=False)
    lawyer_id = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # ── Relationships ────────────────────────────────────────────────────────
    client = relationship("Client", back_populates="cases")
    lawyer = relationship("User", back_populates="cases", foreign_keys=[lawyer_id])
    hearings = relationship(
        "Hearing", back_populates="case", cascade="all, delete-orphan", passive_deletes=True
    )
    documents = relationship(
        "Document", back_populates="case", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<Case id={self.id} number={self.case_number!r} status={self.status.value!r}>"
