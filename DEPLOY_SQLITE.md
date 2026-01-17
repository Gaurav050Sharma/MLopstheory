# Deploy to Render with SQLite - Simple Guide

## Why SQLite?
✅ No separate database service needed
✅ Simpler setup - just one web service
✅ FREE persistent storage on Render
✅ Perfect for small to medium apps

## Quick Deployment Steps

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Ready for deployment"
git remote add origin https://github.com/yourusername/fleet-maintenance.git
git branch -M main
git push -u origin main
```

### 2. Deploy Backend on Render

1. Go to **[render.com](https://render.com)** and sign up

2. **Create Web Service:**
   - Click **"New +"** → **"Web Service"**
   - Connect your GitHub repository
   - **Settings:**
     - Name: `fleet-maintenance-api`
     - Root Directory: `backend`
     - Runtime: **Python 3**
     - Build Command: `pip install -r requirements.txt`
     - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
     - Instance Type: **Free**

3. **Add Persistent Disk** (IMPORTANT!):
   - Scroll down to **"Disks"** section
   - Click **"Add Disk"**
   - **Name:** `sqlite-data`
   - **Mount Path:** `/data`
   - **Size:** 1 GB
   - Click **Save**

4. **Environment Variables:**
   ```
   DATABASE_URL=sqlite:////data/fleet_maintenance.db
   SECRET_KEY=your-random-secret-key-here-change-me
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   CORS_ORIGINS=https://your-frontend-name.onrender.com
   ```

5. Click **"Create Web Service"**
   - Wait 3-5 minutes
   - Copy your backend URL: `https://fleet-maintenance-api.onrender.com`

### 3. Initialize Database

After deployment, go to **Shell** tab in Render and run:
```bash
python create_initial_data.py
```

This creates:
- Admin: `admin@fleet.com` / `admin123`
- Technician: `tech@fleet.com` / `tech123`  
- User: `user@fleet.com` / `user123`

### 4. Deploy Frontend

1. **Create Static Site:**
   - Click **"New +"** → **"Static Site"**
   - Connect same GitHub repo
   - **Settings:**
     - Name: `fleet-maintenance-frontend`
     - Root Directory: `frontend`
     - Build Command: `npm install && npm run build`
     - Publish Directory: `dist`

2. **Environment Variables:**
   ```
   VITE_API_URL=https://fleet-maintenance-api.onrender.com
   ```
   (Use your actual backend URL from step 2)

3. Click **"Create Static Site"**
   - Wait 3-5 minutes
   - Get your URL: `https://fleet-maintenance-frontend.onrender.com`

### 5. Update CORS

Go back to backend service → Environment → Update:
```
CORS_ORIGINS=https://fleet-maintenance-frontend.onrender.com
```

Save and let it redeploy.

### 6. Test! 🎉

Open your frontend URL and login with:
- **Email:** `admin@fleet.com`
- **Password:** `admin123`

## Important Notes

⚠️ **Data Persistence:** With the mounted disk at `/data`, your SQLite database persists across deployments!

⚠️ **Free Tier Limits:**
- Services spin down after 15 min of inactivity
- First request after sleep takes 30-60 seconds
- 1 GB disk storage
- 750 hours/month runtime

💡 **For Production:** Upgrade to paid plan ($7/month) to prevent spin-down

## Troubleshooting

**"Database is locked" error:**
- SQLite allows only one writer at a time
- Fine for low-medium traffic
- For high traffic, consider PostgreSQL

**Database file not found:**
- Make sure disk is mounted at `/data`
- Check DATABASE_URL: `sqlite:////data/fleet_maintenance.db` (4 slashes!)

**CORS errors:**
- Verify CORS_ORIGINS matches your exact frontend URL
- No trailing slash

## Upgrade Path

If you need more power later:
1. Export SQLite data: `sqlite3 fleet_maintenance.db .dump > backup.sql`
2. Create PostgreSQL database on Render
3. Import data and update DATABASE_URL
4. Redeploy

## Total Time: ~10 minutes! ⚡
