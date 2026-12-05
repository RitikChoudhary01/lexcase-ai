"""
Application configuration — loaded from environment / .env file.
Uses pydantic-settings for type-safe, validated configuration.
"""
from __future__ import annotations

from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ── Application ──────────────────────────────────────────────────────────
    APP_NAME: str = "Legal Case Management System"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # ── Database ─────────────────────────────────────────────────────────────
    DATABASE_URL: str = "sqlite:///./legal_case.db"

    # ── Security / JWT ──────────────────────────────────────────────────────
    SECRET_KEY: str = "change-this-secret-key-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # ── AI Providers ────────────────────────────────────────────────────────
    AI_PROVIDER: str = Field(default="azure", description="azure | gemini | openai")

    # Azure OpenAI
    AZURE_OPENAI_API_KEY: str = ""
    AZURE_OPENAI_ENDPOINT: str = ""
    AZURE_OPENAI_MODEL: str = "gpt-4.1-mini"

    # Standard OpenAI
    OPENAI_API_KEY: str = ""

    # Google Gemini
    GEMINI_API_KEY: str = ""

    # ── Supabase ────────────────────────────────────────────────────────────
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    # ── File Storage ────────────────────────────────────────────────────────
    UPLOAD_DIR: str = "./uploads"
    MAX_UPLOAD_SIZE_MB: int = 20
    ALLOWED_EXTENSIONS: List[str] = Field(
        default=["pdf", "doc", "docx", "txt"],
        description="Permitted file extensions for document upload",
    )
    ALLOWED_MIME_TYPES: List[str] = Field(
        default=[
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain",
        ],
        description="Permitted MIME types for document upload",
    )

    # ── CORS ────────────────────────────────────────────────────────────────
    ALLOWED_ORIGINS: List[str] = Field(
        default=[
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175",
            "http://localhost:5180",
            "http://localhost:3000",
            "http://127.0.0.1:5180",
            "http://127.0.0.1:5174",
            "http://127.0.0.1:5173",
        ],
        description="Allowed CORS origins",
    )


@lru_cache()
def get_settings() -> Settings:
    """Singleton accessor for application settings."""
    return Settings()


# Module-level shorthand used throughout the codebase
settings = get_settings()
