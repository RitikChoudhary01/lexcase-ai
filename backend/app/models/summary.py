"""
Summary model — stores AI-generated document summaries with verification status.
"""
from __future__ import annotations

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Summary(Base):
    __tablename__ = "summaries"

    id = Column(Integer, primary_key=True, index=True)
    document_type = Column(String(100))
    summary_text = Column(Text, nullable=False)
    key_points = Column(JSON, default=list)
    important_dates = Column(JSON, default=list)
    parties = Column(JSON, default=list)
    action_items = Column(JSON, default=list)
    ai_model = Column(String(100))
    ai_generated = Column(Boolean, default=True)
    human_verified = Column(Boolean, default=False)
    verified_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    verification_notes = Column(Text)

    # ── Foreign Key ──────────────────────────────────────────────────────────
    document_id = Column(
        Integer, ForeignKey("documents.id", ondelete="CASCADE"), unique=True, nullable=False
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # ── Relationships ────────────────────────────────────────────────────────
    document = relationship("Document", back_populates="summary")
    verifier = relationship("User", foreign_keys=[verified_by])

    def __repr__(self) -> str:
        return f"<Summary id={self.id} doc_id={self.document_id} verified={self.human_verified}>"
