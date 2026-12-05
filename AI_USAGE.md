# AI Usage Log

This file documents all sections of the project where AI coding assistants were used, as per responsible-use guidelines.

---

## How to Use This File
For each AI-assisted section, log:
- **Section/File**: Which file or feature was assisted
- **Tool Used**: GitHub Copilot / ChatGPT / Gemini / Antigravity AI
- **Prompt / Usage**: Brief description of what was prompted
- **Verified By**: Human reviewer who checked the output
- **Changes Made**: Any corrections or modifications after review

---

## Log Entries

| # | Date | Section/File | Tool | Usage Description | Verified | Changes |
|---|------|-------------|------|-------------------|----------|---------|
| 1 | 2026-08-25 | Project scaffold | Antigravity AI | Full project structure scaffolding — backend (FastAPI, models, schemas, routes) and frontend (React, pages, components) from architecture doc | Pending | Initial scaffold, iterated manually |
| 2 | 2026-08-25 | `app/services/ai_service.py` | Antigravity AI | AI document summarization pipeline — PDF extraction, chunking, multi-provider support (Azure/Gemini/OpenAI) | Pending | Added Azure OpenAI Foundry support |
| 3 | 2026-08-25 | `app/services/*.py` | Antigravity AI | Service layer creation (case, hearing, document, analytics services) | Pending | — |
| 4 | 2026-08-25 | `app/api/routes/*.py` | Antigravity AI | Route handlers with RBAC, audit logging integration | Pending | — |
| 5 | 2026-08-25 | `frontend/src/pages/*.jsx` | Antigravity AI | Full CRUD UI — Cases modal, Hearings modal, CaseDetail with filtering, Dashboard with charts | Pending | — |
| 6 | 2026-08-25 | `tests/*.py` | Antigravity AI | Comprehensive test suite — conftest, auth, cases, hearings, documents, dashboard | Pending | — |
| 7 | 2026-08-25 | Docker / CI config | Antigravity AI | Dockerfile, docker-compose.yml, .env.example | Pending | — |

---

## Responsible Use Policy
- All AI-generated summaries are treated as **informational drafts only**
- AI output is **never treated as legal advice**
- All AI output is flagged for **lawyer review** before use
- Every AI-assisted code section is **manually reviewed** before merging
- Prompts used for document summarization are **not stored** beyond session

---

## AI Summarization Disclaimer
The AI-powered document summarization feature in this system:
- Uses Gemini API / OpenAI API / Azure OpenAI for generating structured summaries
- **Outputs are informational only and do NOT constitute legal advice**
- Every AI-generated summary is flagged with `ai_generated: true` and `human_verified: false`
- A qualified lawyer must review and verify summaries before any professional use
- The system provides a "Verify" workflow for lawyers to approve or modify AI outputs
