"""
Document model — tracks uploaded legal documents and their metadata.
"""
from __future__ import annotations

from sqlalchemy import BigInteger, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    original_filename = Column(String(300), nullable=False)
    stored_filename = Column(String(300), nullable=False)
    storage_url = Column(String(500), nullable=False)
    file_type = Column(String(20))
    file_size = Column(BigInteger)  # bytes
    version = Column(Integer, default=1)
    description = Column(Text)
    tags = Column(String(500))  # comma-separated tags

    # ── Foreign Keys ─────────────────────────────────────────────────────────
    case_id = Column(Integer, ForeignKey("cases.id", ondelete="CASCADE"), nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # ── Relationships ────────────────────────────────────────────────────────
    case = relationship("Case", back_populates="documents")
    uploader = relationship("User", foreign_keys=[uploaded_by])
    summary = relationship("Summary", back_populates="document", uselist=False, cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Document id={self.id} file={self.original_filename!r}>"
