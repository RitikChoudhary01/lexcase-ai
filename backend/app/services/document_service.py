"""
Document management service — business logic for legal document operations.
Handles upload, storage, retrieval, and deletion with security checks.
"""
from __future__ import annotations

import logging
import os
import uuid

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document

logger = logging.getLogger(__name__)


def list_documents(
    db: Session,
    *,
    case_id: int | None = None,
    skip: int = 0,
    limit: int = 50,
):
    """List documents with optional case_id filter."""
    query = db.query(Document)
    if case_id:
        query = query.filter(Document.case_id == case_id)
    return query.order_by(Document.created_at.desc()).offset(skip).limit(limit).all()


def get_document(db: Session, document_id: int) -> Document:
    """Get a single document by ID, or raise 404."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


async def upload_document(
    db: Session,
    *,
    case_id: int,
    user_id: int,
    file: UploadFile,
    description: str | None = None,
    tags: str | None = None,
) -> Document:
    """Upload and store a legal document securely."""
    # Determine extension from filename (more reliable than browser MIME)
    ext = os.path.splitext(file.filename or "unknown")[1].lower()
    allowed_exts = [f".{e}" for e in settings.ALLOWED_EXTENSIONS]
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext}' not allowed. Accepted: {', '.join(settings.ALLOWED_EXTENSIONS)}",
        )

    # Validate file size
    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit",
        )

    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    # Ensure upload dir exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # Generate unique filename and persist
    stored_filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, stored_filename)

    with open(file_path, "wb") as f:
        f.write(content)

    document = Document(
        original_filename=file.filename or "unknown",
        stored_filename=stored_filename,
        storage_url=f"/uploads/{stored_filename}",
        file_type=ext.lstrip("."),
        file_size=len(content),
        description=description,
        tags=tags,
        case_id=case_id,
        uploaded_by=user_id,
    )
    db.add(document)
    db.commit()
    db.refresh(document)

    logger.info(
        "Uploaded document '%s' (id=%d) for case %d",
        document.original_filename,
        document.id,
        case_id,
    )
    return document


def delete_document(db: Session, document_id: int) -> None:
    """Delete a document and remove the physical file from disk."""
    doc = get_document(db, document_id)
    file_path = os.path.join(settings.UPLOAD_DIR, doc.stored_filename)
    if os.path.exists(file_path):
        os.remove(file_path)
    filename = doc.original_filename
    db.delete(doc)
    db.commit()
    logger.info("Deleted document '%s' (id=%d)", filename, document_id)
