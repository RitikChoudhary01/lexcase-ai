"""
Legal Case Management System — FastAPI application entry point.

This module creates and configures the FastAPI app, registers all API routers,
sets up middleware, and ensures the database is ready at startup.
"""
from __future__ import annotations

import logging
import os
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# ── Logging configuration ───────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger(__name__)

# ── Application imports (must come after logging setup) ─────────────────────
from app.core.config import settings
from app.core.database import Base, engine
from app.api.routes import (
    ai,
    audit_logs,
    auth,
    cases,
    clients,
    dashboard,
    documents,
    hearings,
    users,
)

# Ensure models are registered with SQLAlchemy
import app.models  # noqa: F401

# ── Create database tables ──────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)
logger.info("Database tables created / verified")

# ── Ensure upload directory exists ──────────────────────────────────────────
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

# ── FastAPI application ─────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Assisted Smart Legal Case & Document Management System API",
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    debug=settings.DEBUG,
)

# ── CORS middleware ─────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static files (document storage) ────────────────────────────────────────
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# ── API routers ─────────────────────────────────────────────────────────────
API_PREFIX = "/api/v1"

app.include_router(auth.router,      prefix=f"{API_PREFIX}/auth",      tags=["Authentication"])
app.include_router(clients.router,   prefix=f"{API_PREFIX}/clients",   tags=["Clients"])
app.include_router(cases.router,     prefix=f"{API_PREFIX}/cases",     tags=["Cases"])
app.include_router(hearings.router,  prefix=f"{API_PREFIX}/hearings",  tags=["Hearings"])
app.include_router(documents.router, prefix=f"{API_PREFIX}/documents", tags=["Documents"])
app.include_router(ai.router,        prefix=f"{API_PREFIX}/ai",        tags=["AI Summarization"])
app.include_router(dashboard.router, prefix=f"{API_PREFIX}/dashboard", tags=["Dashboard"])
app.include_router(audit_logs.router, prefix=f"{API_PREFIX}/audit-logs", tags=["Audit Trail"])
app.include_router(users.router,      prefix=f"{API_PREFIX}/users",      tags=["Users"])

logger.info("All API routers registered under %s", API_PREFIX)


# ── Health check endpoints ──────────────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {
        "message": f"{settings.APP_NAME} API is running",
        "version": settings.APP_VERSION,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}
