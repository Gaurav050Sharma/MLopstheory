# Quick Reference Guide

## 🔗 Important URLs

### Development (Local)
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Deployment Platforms
- GitHub: https://github.com
- Render: https://render.com
- Vercel: https://vercel.com
- Railway: https://railway.app

---

## 👥 Default User Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@fleet.com | admin123 |
| Technician | tech@fleet.com | tech123 |
| User | user@fleet.com | user123 |

---

## 📁 Key Files

### Backend
- `backend/main.py` - FastAPI entry point
- `backend/auth.py` - Authentication logic
- `backend/database.py` - Database configuration
- `backend/models.py` - Database models
- `backend/.env.example` - Environment variables template

### Frontend
- `frontend/src/App.jsx` - Main React component
- `frontend/src/api/axios.js` - API client
- `frontend/src/context/AuthContext.jsx` - Auth state

### Deployment
- `START_HERE.md` - Deployment checklist (START HERE!)
- `DEPLOY_SQLITE.md` - SQLite deployment guide
- `docker-compose.yml` - Docker deployment
- `.gitignore` - Git ignore rules

---

## 🔧 Common Commands

### Development
```bash
# Backend
cd backend
uvicorn main:app --reload

# Frontend
cd frontend
npm run dev

# Create initial data
python create_initial_data.py
```

### Git
```bash
# Check status
git status

# Add all changes
git add .

# Commit
git commit -m "Your message"

# Push to GitHub
git push origin main
```

### Docker
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f
```

---

## 🌍 Environment Variables

### Backend (.env)
```
DATABASE_URL=sqlite:///./fleet_maintenance.db
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
```

### Production (Render)
Backend:
```
DATABASE_URL=sqlite:////data/fleet_maintenance.db
SECRET_KEY=random-secret-key-change-me
CORS_ORIGINS=https://your-frontend.onrender.com
```

Frontend:
```
VITE_API_URL=https://your-backend.onrender.com
```

---

## 🐛 Quick Troubleshooting

### Login not working
1. Check backend is running
2. Verify users exist: `python create_initial_data.py`
3. Check browser console for errors

### CORS errors
1. Update `CORS_ORIGINS` in backend
2. Match exact frontend URL (with https://)
3. Restart backend after changes

### Database errors
1. Delete `fleet_maintenance.db` file
2. Run `python create_initial_data.py`
3. Restart backend

### Frontend can't connect
1. Check `VITE_API_URL` in frontend/.env
2. Verify backend is running
3. Check backend URL is correct

---

## 📊 Project Stats

- **Backend**: Python 3.9+, FastAPI
- **Frontend**: React 19, Vite
- **Database**: SQLite (1 file)
- **Authentication**: JWT + HttpOnly Cookies
- **Deployment**: Ready for Render, Vercel, Docker

---

## 🚀 Deployment Status Checklist

- [ ] Code committed to Git
- [ ] Pushed to GitHub
- [ ] Backend deployed on Render
- [ ] Persistent disk added
- [ ] Database initialized
- [ ] Frontend deployed
- [ ] CORS configured
- [ ] App tested and working

---

## 📞 Support Resources

- FastAPI Docs: https://fastapi.tiangolo.com
- React Docs: https://react.dev
- Render Docs: https://render.com/docs
- Vite Docs: https://vitejs.dev

---

## ⚡ Next Steps After Deployment

1. Change default passwords
2. Add custom domain (optional)
3. Set up email notifications
4. Configure backup strategy
5. Add monitoring/logging
6. Customize branding
7. Add more features!

---

**Ready to deploy?** Open [START_HERE.md](START_HERE.md) and follow the steps! 🎉
