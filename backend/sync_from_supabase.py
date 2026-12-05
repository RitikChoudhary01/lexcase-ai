"""
Sync script — pulls all seed/production data from Supabase REST API into the local database.
"""
from __future__ import annotations

import os
import sys
from datetime import datetime

# Add project root to sys.path
sys.path.insert(0, os.path.dirname(__file__))

import httpx
from app.core.config import settings
from app.core.database import SessionLocal, engine, Base
from app.models.user import User, UserRole
from app.models.client import Client
from app.models.case import Case, CaseStatus, CaseType
from app.models.hearing import Hearing, HearingStatus
from app.models.document import Document
from app.models.summary import Summary
from app.models.audit_log import AuditLog

SUPABASE_URL = os.getenv("SUPABASE_URL") or settings.SUPABASE_URL
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or settings.SUPABASE_SERVICE_ROLE_KEY

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Accept": "application/json",
}

def parse_dt(val: str | None) -> datetime | None:
    if not val:
        return None
    try:
        # e.g. 2026-08-28T16:02:51.298295+00:00
        return datetime.fromisoformat(val)
    except Exception:
        return None

def sync():
    print(f"Connecting to Supabase at: {SUPABASE_URL}")
    client = httpx.Client(base_url=SUPABASE_URL, headers=HEADERS, timeout=15.0)

    # Recreate tables if needed
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Sync Users
        res_users = client.get("/rest/v1/users?select=*").json()
        print(f"Fetched {len(res_users)} users from Supabase")
        for u in res_users:
            existing = db.query(User).filter(User.id == u["id"]).first()
            if not existing:
                user = User(
                    id=u["id"],
                    full_name=u["full_name"],
                    email=u["email"],
                    password_hash=u["password_hash"],
                    role=UserRole(u["role"]),
                    is_active=u.get("is_active", True),
                    created_at=parse_dt(u.get("created_at")),
                    updated_at=parse_dt(u.get("updated_at")),
                )
                db.add(user)
            else:
                existing.full_name = u["full_name"]
                existing.password_hash = u["password_hash"]
                existing.role = UserRole(u["role"])
                existing.is_active = u.get("is_active", True)
        db.commit()

        # 2. Sync Clients
        res_clients = client.get("/rest/v1/clients?select=*").json()
        print(f"Fetched {len(res_clients)} clients from Supabase")
        for c in res_clients:
            existing = db.query(Client).filter(Client.id == c["id"]).first()
            if not existing:
                client_obj = Client(
                    id=c["id"],
                    full_name=c["full_name"],
                    email=c["email"],
                    phone=c.get("phone"),
                    address=c.get("address"),
                    notes=c.get("notes"),
                    created_at=parse_dt(c.get("created_at")),
                    updated_at=parse_dt(c.get("updated_at")),
                )
                db.add(client_obj)
            else:
                existing.full_name = c["full_name"]
                existing.email = c["email"]
                existing.phone = c.get("phone")
                existing.address = c.get("address")
                existing.notes = c.get("notes")
        db.commit()

        # 3. Sync Cases
        res_cases = client.get("/rest/v1/cases?select=*").json()
        print(f"Fetched {len(res_cases)} cases from Supabase")
        for cs in res_cases:
            existing = db.query(Case).filter(Case.id == cs["id"]).first()
            if not existing:
                case_obj = Case(
                    id=cs["id"],
                    case_number=cs["case_number"],
                    title=cs["title"],
                    description=cs.get("description"),
                    case_type=CaseType(cs["case_type"]) if cs.get("case_type") else CaseType.civil,
                    status=CaseStatus(cs["status"]) if cs.get("status") else CaseStatus.open,
                    court_name=cs.get("court_name"),
                    judge_name=cs.get("judge_name"),
                    filing_date=parse_dt(cs.get("filing_date")),
                    closing_date=parse_dt(cs.get("closing_date")),
                    client_id=cs["client_id"],
                    lawyer_id=cs["lawyer_id"],
                    created_at=parse_dt(cs.get("created_at")),
                    updated_at=parse_dt(cs.get("updated_at")),
                )
                db.add(case_obj)
            else:
                existing.title = cs["title"]
                existing.description = cs.get("description")
                existing.status = CaseStatus(cs["status"]) if cs.get("status") else CaseStatus.open
                existing.court_name = cs.get("court_name")
                existing.judge_name = cs.get("judge_name")
        db.commit()

        # 4. Sync Hearings
        res_hearings = client.get("/rest/v1/hearings?select=*").json()
        print(f"Fetched {len(res_hearings)} hearings from Supabase")
        for h in res_hearings:
            existing = db.query(Hearing).filter(Hearing.id == h["id"]).first()
            if not existing:
                h_obj = Hearing(
                    id=h["id"],
                    title=h["title"],
                    purpose=h.get("purpose"),
                    court_name=h.get("court_name"),
                    court_room=h.get("court_room"),
                    judge_name=h.get("judge_name"),
                    hearing_date=parse_dt(h["hearing_date"]),
                    status=HearingStatus(h["status"]) if h.get("status") else HearingStatus.scheduled,
                    notes=h.get("notes"),
                    reminder_sent=h.get("reminder_sent", False),
                    case_id=h["case_id"],
                    created_at=parse_dt(h.get("created_at")),
                    updated_at=parse_dt(h.get("updated_at")),
                )
                db.add(h_obj)
            else:
                existing.title = h["title"]
                existing.purpose = h.get("purpose")
                existing.hearing_date = parse_dt(h["hearing_date"])
                existing.status = HearingStatus(h["status"]) if h.get("status") else HearingStatus.scheduled
        db.commit()

        # 5. Sync Documents
        res_docs = client.get("/rest/v1/documents?select=*").json()
        print(f"Fetched {len(res_docs)} documents from Supabase")
        for d in res_docs:
            existing = db.query(Document).filter(Document.id == d["id"]).first()
            if not existing:
                doc_obj = Document(
                    id=d["id"],
                    original_filename=d["original_filename"],
                    stored_filename=d["stored_filename"],
                    storage_url=d["storage_url"],
                    file_type=d.get("file_type"),
                    file_size=d.get("file_size"),
                    version=d.get("version", 1),
                    description=d.get("description"),
                    tags=d.get("tags"),
                    case_id=d["case_id"],
                    uploaded_by=d["uploaded_by"],
                    created_at=parse_dt(d.get("created_at")),
                    updated_at=parse_dt(d.get("updated_at")),
                )
                db.add(doc_obj)
        db.commit()

        # 6. Sync Summaries
        res_summaries = client.get("/rest/v1/summaries?select=*").json()
        print(f"Fetched {len(res_summaries)} summaries from Supabase")
        for s in res_summaries:
            existing = db.query(Summary).filter(Summary.id == s["id"]).first()
            if not existing:
                sum_obj = Summary(
                    id=s["id"],
                    document_type=s.get("document_type"),
                    summary_text=s["summary_text"],
                    key_points=s.get("key_points") or [],
                    important_dates=s.get("important_dates") or [],
                    parties=s.get("parties") or [],
                    action_items=s.get("action_items") or [],
                    ai_model=s.get("ai_model"),
                    ai_generated=s.get("ai_generated", True),
                    human_verified=s.get("human_verified", False),
                    verified_by=s.get("verified_by"),
                    verification_notes=s.get("verification_notes"),
                    document_id=s["document_id"],
                    created_at=parse_dt(s.get("created_at")),
                    updated_at=parse_dt(s.get("updated_at")),
                )
                db.add(sum_obj)
        db.commit()

        # 7. Sync Audit Logs
        res_logs = client.get("/rest/v1/audit_logs?select=*").json()
        print(f"Fetched {len(res_logs)} audit logs from Supabase")
        for log in res_logs:
            existing = db.query(AuditLog).filter(AuditLog.id == log["id"]).first()
            if not existing:
                log_obj = AuditLog(
                    id=log["id"],
                    action=log["action"],
                    resource_type=log.get("resource_type"),
                    resource_id=log.get("resource_id"),
                    details=log.get("details"),
                    ip_address=log.get("ip_address"),
                    user_agent=log.get("user_agent"),
                    user_id=log.get("user_id"),
                    created_at=parse_dt(log.get("created_at")),
                )
                db.add(log_obj)
        db.commit()

        print("\n✅ Successfully synced all Supabase tables to local backend database!")
    except Exception as e:
        print(f"❌ Error during sync: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    sync()
