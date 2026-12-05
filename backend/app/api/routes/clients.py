"""
Client management routes — CRUD operations for law firm clients.
"""
from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.client import Client
from app.schemas.client import ClientCreate, ClientResponse, ClientUpdate
from app.services.audit_service import log_action

router = APIRouter()


@router.get("/", response_model=List[ClientResponse])
def list_clients(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """List all clients (all authenticated users)."""
    return db.query(Client).order_by(Client.created_at.desc()).offset(skip).limit(limit).all()


@router.post("/", response_model=ClientResponse, status_code=201)
def create_client(
    client_in: ClientCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Create a new client record."""
    existing = db.query(Client).filter(Client.email == client_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Client with this email already exists")

    client = Client(**client_in.model_dump())
    db.add(client)
    db.commit()
    db.refresh(client)

    log_action(
        db,
        current_user.id,
        "create_client",
        resource_type="client",
        resource_id=client.id,
        details=f"Created client '{client.full_name}'",
    )
    return client


@router.get("/{client_id}", response_model=ClientResponse)
def get_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a client by ID."""
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return client


@router.put("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    client_in: ClientUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "lawyer")),
):
    """Update a client record."""
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    for field, value in client_in.model_dump(exclude_unset=True).items():
        setattr(client, field, value)
    db.commit()
    db.refresh(client)

    log_action(
        db,
        current_user.id,
        "update_client",
        resource_type="client",
        resource_id=client.id,
        details=f"Updated client '{client.full_name}'",
    )
    return client


@router.delete("/{client_id}", status_code=204)
def delete_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin")),
):
    """Delete a client (admin only)."""
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    client_name = client.full_name
    db.delete(client)
    db.commit()

    log_action(
        db,
        current_user.id,
        "delete_client",
        resource_type="client",
        resource_id=client_id,
        details=f"Deleted client '{client_name}'",
    )
