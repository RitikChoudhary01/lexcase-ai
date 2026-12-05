"""
Seed script — creates the default admin user if one does not exist.

Usage::

    python seed_admin.py
"""
from __future__ import annotations

import sys
import os

# Ensure the project root is on the path
sys.path.insert(0, os.path.dirname(__file__))

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole


ADMIN_EMAIL = "admin@lawfirm.com"
ADMIN_PASSWORD = "admin123"


def seed() -> None:
    db = SessionLocal()
    try:
        existing = db.query(User).filter(User.email == ADMIN_EMAIL).first()
        if existing:
            print(f"✓ Admin user already exists: {ADMIN_EMAIL}")
            return

        admin = User(
            full_name="System Admin",
            email=ADMIN_EMAIL,
            password_hash=hash_password(ADMIN_PASSWORD),
            role=UserRole.admin,
        )
        db.add(admin)
        db.commit()
        print(f"✓ Admin user created: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
    except Exception as exc:
        print(f"✗ Error seeding admin user: {exc}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
