# FreshAudit

FreshAudit is an enterprise-grade Inventory Quality & Cycle Counting System for warehouse operations.

## Project Overview
- Central Admin role for warehouse, auditor, audit, snapshot, and inventory management
- Hub Auditor role for scanning shelves, scanning SKUs, submitting counts, and reviewing audit results
- Immutable audit snapshots and count records with audit trail logging
- Role-based API access using JWT authentication
- Backend using Express + Prisma + PostgreSQL
- Frontend using React + Vite + TypeScript

## Repository Structure
- `backend/` — Express API, Prisma ORM, authentication, audit and warehouse controllers
- `frontend/` — React admin auditor UI built with Vite
- `.env.example` — sample environment variables
- `docker-compose.yml` — local development stack for backend, frontend, and database

## Prerequisites
- Node.js 18+ installed
- npm available
- Docker Desktop (optional, recommended for containerized local setup)
- Git installed for repository version control and push

## Environment Setup
1. Copy the environment template:
   ```bash
   copy .env.example .env
   ```
2. Edit `.env` with your local values:
   - `DATABASE_URL` — PostgreSQL connection string
   - `JWT_SECRET` — a secure secret for JWT signing
   - `JWT_EXPIRES_IN` — token lifetime (example: `8h`)
   - `API_PORT` — backend port (default `4000`)
   - `FRONTEND_URL` — frontend origin (default `http://localhost:5173`)

## Local Development
### Backend
```bash
cd backend
npm install
npx prisma generate
npm run dev
```
- Backend server starts on `http://localhost:4000`
- API documentation available at `http://localhost:4000/docs`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
- Frontend app starts on `http://localhost:5173`

### Docker Compose (Recommended)
If you want a single command setup for database and services:
```bash
docker compose up --build
```
Then open:
- Backend: `http://localhost:4000`
- Frontend: `http://localhost:5173`
- API docs: `http://localhost:4000/docs`

## Running Tests
### Backend tests
```bash
cd backend
npm test
```

## Preparing for GitHub Push
1. Initialize repository if not already created:
   ```bash
git init
   git add .
   git commit -m "Initial FreshAudit assignment submission"
   ```
2. Add remote repository and push:
   ```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
3. If the remote already exists:
   ```bash
git add .
git commit -m "Prepare FreshAudit assignment for submission"
git push
   ```

## Notes for Submission
- Ensure `.env` is not committed; use `.env.example` for configuration reference
- Confirm backend and frontend are both running successfully before submission
- Use GitHub to share the repository URL with your instructor or assignment portal

## Contact
If you need help running the application, please check the backend logs and frontend dev server output for errors. Ensure `freshaudit_token` and `freshaudit_user` are cleared from local storage when switching user roles.
