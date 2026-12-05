# AI-Assisted Smart Legal Case & Document Management System

> **Product 8** — A full-stack platform for managing legal cases, clients, hearings, and AI-powered document summarization.

---

## 🚀 Tech Stack

| Layer      | Technology                                    |
| ---------- | --------------------------------------------- |
| Frontend   | React + Vite + Tailwind CSS + Recharts        |
| Backend    | Python 3.11 + FastAPI + Pydantic + SQLAlchemy |
| Database   | PostgreSQL                                    |
| Auth       | JWT + RBAC (Admin / Lawyer / Client)          |
| AI         | Gemini API / OpenAI API                       |
| DevOps     | Docker + GitHub Actions                       |
| Deployment | Render / Firebase / AWS Free Tier             |

---

## 📁 Project Structure

```
legal-case-management/
├── backend/         # FastAPI backend
├── frontend/        # React frontend
├── docker-compose.yml
├── .env.example
├── AI_USAGE.md
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 18+
- Python 3.11+

### 1. Clone & Configure

```bash
git clone <repo-url>
cd legal-case-management
cp .env.example .env
# Edit .env with your API keys and DB credentials
```

### 2. Run with Docker

```bash
docker-compose up --build
```

### 3. Run Locally (Development)

**Backend:**

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

---

## 📡 API Documentation

Once the backend is running, visit:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

---

## 🔐 User Roles

| Capability          | Admin | Lawyer | Client  |
| ------------------- | ----- | ------ | ------- |
| Manage users        | ✅    | ❌     | ❌      |
| Create clients      | ✅    | ✅     | ❌      |
| Create/manage cases | ✅    | ✅     | Limited |
| Manage hearings     | ✅    | ✅     | ❌      |
| Upload documents    | ✅    | ✅     | Limited |
| View assigned cases | ✅    | ✅     | ✅      |

---

## 🤖 AI Features

- PDF legal document upload and text extraction
- Chunking large documents for AI processing
- Gemini / OpenAI API for structured summaries
- Human (lawyer) review flag on all AI outputs
- AI output is **informational only — not legal advice**

---

## 🧪 Testing

```bash
cd backend
pytest tests/ -v
```

---

## 📦 MVP Modules

1. ✅ Client & case registration with status tracking
2. ✅ Court hearing calendar with reminders
3. ✅ Secure legal document upload & storage
4. ✅ AI-generated summaries of uploaded legal documents
5. ✅ Analytics dashboard (case status, upcoming hearings)
6. ✅ REST API with JWT authentication, deployed to the cloud

---

## 🎯 Stretch Goals

- Contract lifecycle & evidence versioning module
- AI-assisted legal research (case-law Q&A)
- Role-based client portal with email/SMS notifications

Run the deshboard

cd "d:\AI Assistent legal case projects\legal-case-management\backend"
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

cd "d:\AI Assistent legal case projects\legal-case-management\frontend"
npm run dev -- --host 0.0.0.0 --port 5180
