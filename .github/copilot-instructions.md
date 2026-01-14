# Fleet Maintenance & Service Management System

## Project Overview
A full-stack fleet maintenance application with Python FastAPI backend and React frontend.

## Quick Start

### Backend (Terminal 1)
```bash
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload
```
API runs at http://localhost:8000

### Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```
App runs at http://localhost:5173

## Login Credentials
- **Admin**: admin@fleet.com / admin123
- **Technician**: tech@fleet.com / tech123
- **User**: user@fleet.com / user123

## Tech Stack
- Backend: FastAPI, SQLAlchemy, JWT Auth
- Frontend: React 19, Vite, Recharts
- Database: SQLite (dev-ready for MySQL)

## Key Features
- Role-based access control (Admin, Technician, User)
- Vehicle and service management
- Data visualization with charts
- Secure HttpOnly cookie authentication

## Development Guidelines
- Work through each checklist item systematically
- Keep communication concise and focused
- Follow development best practices