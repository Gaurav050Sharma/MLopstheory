# Fleet Maintenance & Service Management System

A full-stack application for managing fleet vehicles, maintenance schedules, and service history with role-based access control.

## 🚀 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3.x, FastAPI, SQLAlchemy |
| **Frontend** | React 19, Vite, Recharts |
| **Database** | SQLite (Dev) / MySQL (Prod) |
| **Auth** | JWT with HttpOnly Cookies, RBAC |

## 📁 Project Structure

```
├── backend/
│   ├── routers/          # API route handlers
│   │   ├── auth.py       # Login/logout endpoints
│   │   ├── users.py      # User CRUD (Admin only)
│   │   ├── vehicles.py   # Vehicle management
│   │   └── services.py   # Service/maintenance management
│   ├── main.py           # FastAPI app entry point
│   ├── models.py         # SQLAlchemy models
│   ├── schemas.py        # Pydantic validation schemas
│   ├── auth.py           # JWT & auth utilities
│   ├── database.py       # DB connection config
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/        # Dashboard components
│   │   ├── context/      # Auth context
│   │   ├── components/   # Protected routes
│   │   ├── api/          # Axios config
│   │   └── styles/       # CSS styles
│   └── package.json
└── create_initial_data.py  # Database seeder
```

## 🛠️ Setup Instructions

### Backend

```bash
# From project root
cd backend

# Activate virtual environment
.\venv\Scripts\activate  # Windows
source venv/bin/activate # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Seed the database (run from backend directory)
python create_initial_data.py

# Start server
uvicorn main:app --reload
```
API Docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```
App URL: http://localhost:5173

## 🔐 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@fleet.com | admin123 |
| **Technician** | tech@fleet.com | tech123 |
| **User** | user@fleet.com | user123 |

## ✨ Features

### Admin Dashboard
- ✅ Full CRUD for Users, Vehicles, and Services
- ✅ Assign vehicles to users
- ✅ Assign technicians to services
- ✅ Data visualization (Pie charts, Bar charts)
- ✅ View all records across the system

### Technician Dashboard
- ✅ View assigned services
- ✅ Update service status (Start/Complete)
- ✅ Add notes to services
- ✅ Workload statistics

### User Dashboard
- ✅ View owned vehicles
- ✅ View upcoming/completed services
- ✅ Service history timeline
- ✅ Maintenance charts per vehicle

## 🔒 Security Features

- JWT tokens stored in HttpOnly cookies (not localStorage)
- IDOR protection on vehicle/service endpoints
- Role-based route protection
- Lazy loading to prevent code leakage
- Password hashing with bcrypt

## 📊 API Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /auth/login | User login | Public |
| POST | /auth/logout | User logout | Authenticated |
| GET | /users/me | Current user info | Authenticated |
| GET | /users/ | List all users | Admin |
| POST | /users/ | Create user | Admin |
| GET | /vehicles/ | List vehicles | Role-based |
| POST | /vehicles/ | Create vehicle | Admin |
| GET | /services/ | List services | Role-based |
| POST | /services/ | Create service | Admin |
| PUT | /services/{id}/status | Update status | Technician |

## 🗄️ Database Models

### User
- id, email, hashed_password, role (admin/technician/user)

### Vehicle
- id, make, model, year, license_plate, owner_id (FK to User)

### Service
- id, service_type, scheduled_date, status, notes, vehicle_id, technician_id

---
Built with ❤️ using FastAPI and React

-   **Admin**: Manage Users, Vehicles, Assign Services.
-   **Technician**: View Assigned Services, Update Status.
-   **User**: View Owned Vehicles, Service History.
