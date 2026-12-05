"""
Authentication routes — login, registration, and user profile.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    get_current_user,
    get_password_hash,
    verify_password,
)
from app.models.user import User, UserRole
from app.models.client import Client
from app.models.audit_log import AuditLog
from app.core.config import settings
from app.schemas.user import UserCreate, UserResponse, Token

router = APIRouter()


@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    """Authenticate user and return a JWT bearer token."""
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is inactive")

    token = create_access_token(data={"sub": str(user.id)})
    return Token(access_token=token)


@router.post("/register", response_model=UserResponse, status_code=201)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    """Register a new user account as lawyer or client."""
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    pwd_hash = get_password_hash(user_in.password)
    user = User(
        full_name=user_in.full_name,
        email=user_in.email,
        password_hash=pwd_hash,
        role=user_in.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # If registered as client, also register a client profile record if missing
    if user_in.role == UserRole.client:
        client_existing = db.query(Client).filter(Client.email == user_in.email).first()
        if not client_existing:
            client_record = Client(
                full_name=user_in.full_name,
                email=user_in.email,
                notes="Registered via client portal sign-up",
            )
            db.add(client_record)
            db.commit()

    # Create audit log entry
    try:
        log = AuditLog(
            action="USER_REGISTERED",
            resource_type="user",
            resource_id=user.id,
            details=f"User {user.full_name} registered with role {user.role.value}",
            user_id=user.id,
        )
        db.add(log)
        db.commit()
    except Exception:
        db.rollback()

    # Replicate to Supabase if configured
    try:
        if settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY:
            import httpx
            sb_headers = {
                "apikey": settings.SUPABASE_SERVICE_ROLE_KEY,
                "Authorization": f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}",
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates",
            }
            sb_user_data = {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "password_hash": pwd_hash,
                "role": user.role.value,
                "is_active": True,
            }
            httpx.post(
                f"{settings.SUPABASE_URL}/rest/v1/users",
                headers=sb_headers,
                json=sb_user_data,
                timeout=5.0,
            )
            if user_in.role == UserRole.client:
                sb_client_data = {
                    "full_name": user.full_name,
                    "email": user.email,
                    "notes": "Registered via client portal sign-up",
                }
                httpx.post(
                    f"{settings.SUPABASE_URL}/rest/v1/clients",
                    headers=sb_headers,
                    json=sb_client_data,
                    timeout=5.0,
                )
    except Exception:
        pass  # Replicate silently, don't fail registration if remote is slow

    return user


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Get the currently authenticated user's profile."""
    return current_user
