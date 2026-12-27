# PulseCore ERP

Custom group-wide ERP for PulseCore Technologies and its business divisions:
- SZ Enterprises
- ArtsbyCore9
- Core9 Digital

## Stack
- Frontend: Next.js, TypeScript, Tailwind CSS
- Backend: FastAPI, Python
- Database: PostgreSQL
- Hosting target: Vercel (frontend), separate API host (backend), managed PostgreSQL

## Local setup

### Backend (Windows PowerShell)
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```
API docs: http://localhost:8000/docs

### Frontend
```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```
App: http://localhost:3000

### Database
Create a PostgreSQL database named `pulsecore_erp`, then run:
```powershell
psql -d pulsecore_erp -f database/migrations/001_initial_schema.sql
```

The dashboard currently uses clearly labelled demo figures. Do not treat them as actual business records.
