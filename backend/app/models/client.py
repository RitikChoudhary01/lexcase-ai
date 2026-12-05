"""
Client model — represents a law firm's client.
"""
from __future__ import annotations

from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(200), nullable=False, index=True)
    email = Column(String(200), unique=True, index=True, nullable=False)
    phone = Column(String(30))
    address = Column(Text)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # ── Relationships ────────────────────────────────────────────────────────
    cases = relationship("Case", back_populates="client", cascade="save-update, merge")

    def __repr__(self) -> str:
        return f"<Client id={self.id} name={self.full_name!r}>"
