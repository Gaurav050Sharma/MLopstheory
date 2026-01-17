# Deployment Guide

## Overview
This guide covers deploying the Fleet Maintenance System with:
- **Backend**: FastAPI (Python)
- **Frontend**: React + Vite
- **Database**: SQLite (dev) / PostgreSQL (production)

---

## Option 1: Deploy to Render (Recommended - Free Tier Available)

### Backend Deployment on Render

1. **Create a Render Account**: Go to [render.com](https://render.com) and sign up

2. **Create a PostgreSQL Database**:
   - Click "New" → "PostgreSQL"
   - Name: `fleet-maintenance-db`
   - Plan: Free
   - Copy the **Internal Database URL** (starts with `postgresql://`)

3. **Deploy Backend**:
   - Click "New" → "Web Service"
   - Connect your GitHub repository (or upload code)
   - Settings:
     - **Name**: `fleet-maintenance-api`
     - **Region**: Choose closest to you
     - **Branch**: `main`
     - **Root Directory**: `backend`
     - **Runtime**: Python 3
     - **Build Command**: `pip install -r requirements.txt`
     - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   
4. **Environment Variables** (in Render dashboard):
   ```
   DATABASE_URL=<your-postgres-internal-url>
   SECRET_KEY=<generate-random-secret-key>
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   CORS_ORIGINS=https://your-frontend-url.onrender.com
   ```

5. **Deploy** and copy the backend URL (e.g., `https://fleet-maintenance-api.onrender.com`)

### Frontend Deployment on Render

1. **Update Frontend API URL**:
   - Edit `frontend/src/api/axios.js`
   - Change `baseURL` to your backend URL

2. **Create Static Site**:
   - Click "New" → "Static Site"
   - Connect repository
   - Settings:
     - **Name**: `fleet-maintenance-frontend`
     - **Root Directory**: `frontend`
     - **Build Command**: `npm install && npm run build`
     - **Publish Directory**: `dist`

3. **Deploy** and get your frontend URL

---

## Option 2: Deploy to Railway

### Backend on Railway

1. Go to [railway.app](https://railway.app)
2. Create new project → Deploy from GitHub
3. Add PostgreSQL database
4. Configure environment variables
5. Deploy!

### Frontend on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import Git Repository
3. Framework Preset: Vite
4. Root Directory: `frontend`
5. Add environment variable: `VITE_API_URL=<your-backend-url>`
6. Deploy!

---

## Option 3: Deploy to Heroku

### Prerequisites
```bash
# Install Heroku CLI
# Windows: Download from https://devcenter.heroku.com/articles/heroku-cli

heroku login
```

### Backend on Heroku

```bash
cd backend

# Create Heroku app
heroku create fleet-maintenance-api

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set SECRET_KEY=your-secret-key-here
heroku config:set CORS_ORIGINS=https://your-frontend.vercel.app

# Deploy
git init
git add .
git commit -m "Deploy backend"
heroku git:remote -a fleet-maintenance-api
git push heroku main
```

### Frontend on Vercel/Netlify
Follow Option 2 instructions for frontend.

---

## Option 4: Deploy to AWS (Production-Grade)

### Backend on AWS Elastic Beanstalk

1. **Install AWS CLI & EB CLI**:
```bash
pip install awsebcli
eb init -p python-3.9 fleet-maintenance-api
```

2. **Create environment**:
```bash
eb create fleet-maintenance-env
```

3. **Set environment variables in AWS Console**

### Frontend on AWS S3 + CloudFront
1. Build frontend: `npm run build`
2. Upload `dist/` folder to S3 bucket
3. Configure CloudFront distribution
4. Set up custom domain (optional)

---

## Option 5: Deploy to DigitalOcean App Platform

### Full Stack Deployment

1. Go to [digitalocean.com](https://www.digitalocean.com/)
2. Create new App
3. Connect GitHub repository
4. DigitalOcean will auto-detect both backend and frontend
5. Add PostgreSQL database component
6. Configure environment variables
7. Deploy both in one go!

---

## Quick Deploy with Docker (Any Platform)

### Create Dockerfile for Backend

Already created in `backend/Dockerfile`

### Create Docker Compose

Already created in `docker-compose.yml`

### Deploy to Any Docker Host
```bash
docker-compose up -d
```

---

## Environment Variables Reference

### Backend (.env)
```
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SECRET_KEY=super-secret-key-change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
CORS_ORIGINS=https://your-frontend.com,https://www.your-frontend.com
```

### Frontend (.env)
```
VITE_API_URL=https://your-backend-api.com
```

---

## Post-Deployment Checklist

- [ ] Database is accessible and migrations are run
- [ ] Environment variables are set correctly
- [ ] CORS origins include your frontend domain
- [ ] SSL/HTTPS is enabled
- [ ] Initial admin user is created
- [ ] Backend health check endpoint works
- [ ] Frontend can connect to backend
- [ ] Authentication flow works end-to-end
- [ ] Test all major features
- [ ] Set up monitoring/logging
- [ ] Configure backup strategy for database

---

## Troubleshooting

### CORS Errors
- Update `CORS_ORIGINS` environment variable with your frontend URL
- Ensure `allow_credentials=True` in CORS middleware

### Database Connection Issues
- Verify `DATABASE_URL` format
- Check database credentials
- Ensure database allows connections from your host

### 502 Bad Gateway
- Check backend logs
- Verify start command is correct
- Ensure all dependencies are installed

### Authentication Not Working
- Verify `SECRET_KEY` is set
- Check cookie settings (secure, samesite)
- For production, set `secure=True` in auth.py

---

## Recommended: Render Deployment

**Why Render?**
- ✅ Free tier available
- ✅ Auto-deploys from Git
- ✅ Free PostgreSQL database
- ✅ Zero configuration
- ✅ Free SSL certificates
- ✅ Easy environment variables

**Total time**: ~15 minutes for full deployment!
