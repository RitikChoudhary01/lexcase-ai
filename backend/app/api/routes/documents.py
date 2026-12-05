"""
Document management routes — upload, list, retrieve, and delete legal documents.
"""
from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.schemas.document import DocumentResponse
from app.services.audit_service import log_action
from app.services.document_service import (
    delete_document,
    get_document,
    list_documents,
    upload_document,
)

router = APIRouter()


@router.get("/", response_model=List[DocumentResponse])
def list_documents_route(
    case_id: int | None = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List documents with optional case_id filter."""
    return list_documents(db, case_id=case_id, skip=skip, limit=limit)


@router.post("/upload", response_model=DocumentResponse, status_code=201)
async def upload_document_route(
    case_id: int = Form(...),
    description: str | None = Form(None),
    tags: str | None = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Upload a legal document and store it securely."""
    doc = await upload_document(
        db,
        case_id=case_id,
        user_id=current_user.id,
        file=file,
        description=description,
        tags=tags,
    )
    log_action(
        db,
        current_user.id,
        "upload_document",
        resource_type="document",
        resource_id=doc.id,
        details=f"Uploaded '{doc.original_filename}' for case {case_id}",
    )
    return doc


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document_route(
    document_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a document by ID."""
    return get_document(db, document_id)


@router.delete("/{document_id}", status_code=204)
def delete_document_route(
    document_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Delete a document and remove the physical file."""
    doc = get_document(db, document_id)
    filename = doc.original_filename
    delete_document(db, document_id)
    log_action(
        db,
        current_user.id,
        "delete_document",
        resource_type="document",
        resource_id=document_id,
        details=f"Deleted document '{filename}'",
    )
