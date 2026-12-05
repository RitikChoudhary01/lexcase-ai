"""
AI summarization routes — generate, retrieve, verify and delete AI document summaries.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.document import Document
from app.models.summary import Summary
from app.schemas.document import SummaryResponse, SummaryVerify
from app.services.ai_service import generate_document_summary

router = APIRouter()


@router.post("/summarize/{document_id}", response_model=SummaryResponse)
async def summarize_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """
    Generate (or regenerate) an AI summary for a legal document.
    If a summary already exists it is automatically deleted before regenerating —
    this powers the 'Re-summarize' button without a separate manual delete step.
    The output is flagged as AI-generated and requires human review before use.
    """
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Auto-delete existing summary so Re-summarize always works
    existing = db.query(Summary).filter(Summary.document_id == document_id).first()
    if existing:
        db.delete(existing)
        db.commit()

    # Generate AI summary
    summary_data = await generate_document_summary(doc)

    summary = Summary(
        document_id=document_id,
        document_type=summary_data.get("document_type"),
        summary_text=summary_data.get("summary", ""),
        key_points=summary_data.get("key_points", []),
        important_dates=summary_data.get("important_dates", []),
        parties=summary_data.get("parties", []),
        action_items=summary_data.get("action_items", []),
        ai_model=summary_data.get("ai_model", "unknown"),
        ai_generated=True,
        human_verified=False,
    )
    db.add(summary)
    db.commit()
    db.refresh(summary)
    return summary


@router.get("/summary/{document_id}", response_model=SummaryResponse)
def get_summary(
    document_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get the AI summary for a document."""
    summary = db.query(Summary).filter(Summary.document_id == document_id).first()
    if not summary:
        raise HTTPException(status_code=404, detail="No summary found for this document")
    return summary


@router.delete("/summary/{document_id}", status_code=204)
def delete_summary(
    document_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Delete an existing AI summary so the document can be re-summarized."""
    summary = db.query(Summary).filter(Summary.document_id == document_id).first()
    if not summary:
        raise HTTPException(status_code=404, detail="No summary found for this document")
    db.delete(summary)
    db.commit()


@router.patch("/summary/{document_id}/verify", response_model=SummaryResponse)
def verify_summary(
    document_id: int,
    verify_in: SummaryVerify,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Mark an AI summary as human-verified by a qualified lawyer."""
    summary = db.query(Summary).filter(Summary.document_id == document_id).first()
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")

    summary.human_verified = verify_in.human_verified
    summary.verified_by = current_user.id
    summary.verification_notes = verify_in.verification_notes
    db.commit()
    db.refresh(summary)
    return summary
