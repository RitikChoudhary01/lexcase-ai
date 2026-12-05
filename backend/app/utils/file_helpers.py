"""
Utility helpers for file validation and formatting.
"""
from __future__ import annotations

import os

from app.core.config import settings


def validate_extension(filename: str) -> bool:
    """Check whether a filename has an allowed extension."""
    ext = os.path.splitext(filename)[1].lstrip(".").lower()
    return ext in settings.ALLOWED_EXTENSIONS


def human_readable_size(size_bytes: int) -> str:
    """Convert bytes to a human-readable string."""
    for unit in ("B", "KB", "MB", "GB"):
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} TB"


def sanitize_filename(filename: str) -> str:
    """Strip path components and dangerous characters from a filename."""
    # Remove directory traversal
    filename = os.path.basename(filename)
    # Replace spaces with underscores, strip other problematic characters
    return "".join(c if c.isalnum() or c in "._-" else "_" for c in filename)
