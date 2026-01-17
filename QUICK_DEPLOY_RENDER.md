# Quick Deploy to Render

## Step 1: Prepare Your Repository

1. Initialize Git (if not already done):
```bash
git init
git add .
git commit -m "Initial commit - ready for deployment"
```

2. Push to GitHub:
```bash
# Create a new repository on GitHub first, then:
git remote add origin https://github.com/yourusername/fleet-maintenance.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy Backend on Render

1. Go to https://render.com and sign up/login

2. Click **"New +"** → **"Web Service"**
   - Connect your GitHub repository
   - Name: `fleet-maintenance-api`
   - Region: Choose closest to you
   - Branch: `main`
   - Root Directory: `backend`
   - Runtime: **Python 3**
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Plan: **Free**

3. **Add Persistent Disk** (Important for SQLite!):
   - In the service settings, scroll to **"Disks"**
   - Click **"Add Disk"**
   - Name: `sqlite-data`
   - Mount Path: `/data`
   - Size: 1 GB (Free tier)
   - Click **"Save"**

4. Add Environment Variables (in the "Environment" section):
   ```
   DATABASE_URL=sqlite:////data/fleet_maintenance.db
   SECRET_KEY=<generate-random-string-or-use: your-super-secret-key-12345>
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   CORS_ORIGINS=https://your-frontend-name.onrender.com
   ```

5. Click **"Create Web Service"**
   - Wait 3-5 minutes for deployment
   - **Copy your backend URL** (e.g., `https://fleet-maintenance-api.onrender.com`)

6. Initialize Database:
   - Go to your backend URL + `/docs` (e.g., `https://fleet-maintenance-api.onrender.com/docs`)
   - You should see the FastAPI docs
   - Run the initialization script via Shell in Render dashboard or manually create admin user

## Step 3: Deploy Frontend on Render

1. Click **"New +"** → **"Static Site"**
   - Connect same GitHub repository
   - Name: `fleet-maintenance-frontend`
   - Branch: `main`
   - Root Directory: `frontend`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`

2. Add Environment Variables:
   ```
   VITE_API_URL=<your-backend-url-from-step-2>
   ```
   (e.g., `https://fleet-maintenance-api.onrender.com`)

3. Click **"Create Static Site"**
   - Wait 3-5 minutes
   - **Copy your frontend URL** (e.g., `https://fleet-maintenance-frontend.onrender.com`)

## Step 4: Update CORS Origins

1. Go back to your backend service settings
2. Update the `CORS_ORIGINS` environment variable with your actual frontend URL:
   ```
   CORS_ORIGINS=https://fleet-maintenance-frontend.onrender.com
   ```
3. Click **"Save Changes"** - backend will redeploy automatically

## Step 5: Create Admin User

Option A - Using Render Shell:
1. Go to your backend service → **"Shell"** tab
2. Run the initialization script:
```bash
python create_initial_data.py
```

Option B - Manually via Python:
```bash
python -c "import sys; sys.path.append('.'); from database import SessionLocal; from models import User; from auth import get_password_hash; db = SessionLocal(); admin = User(email='admin@fleet.com', hashed_password=get_password_hash('admin123'), role='admin'); db.add(admin); db.commit(); print('Admin created!')"
```

Option C - First deployment will auto-create tables, then use Shell

## Step 6: Test Your Application

1. Open your frontend URL
2. Try logging in with: `admin@fleet.com` / `admin123`
3. Test all features

## Troubleshooting

### CORS Error
- Make sure `CORS_ORIGINS` in backend includes your exact frontend URL (with https://)
- No trailing slash in the URL

### 500 Internal Server Error
- Check backend logs in Render dashboard
- Verify DATABASE_URL is correct
- Check SECRET_KEY is set

### Database Connection Error
- Make sure DATABASE_URL points to persistent disk: `sqlite:////data/fleet_maintenance.db`
- Verify persistent disk is mounted at `/data`
- Check disk permissions in Render dashboard

### Database File Not Found
- Make sure you created a **Disk** in Render with mount path `/data`
- The database file will be created automatically on first run

### Frontend Can't Connect
- Verify VITE_API_URL is set correctly
- Check browser console for errors
- Make sure backend is deployed and running

## Cost
✅ **Everything is FREE** on Render's free tier!
- Free persistent disk (1 GB for SQLite)
- Free web service (spins down after 15 min of inactivity)
- Free static site hosting

⚠️ Note: Free services spin down after inactivity, first request may take 30-60 seconds to wake up.

💡 **Using SQLite Benefits:**
- No separate database service needed
- Simpler setup
- Perfect for small-medium traffic
- Data persists with disk mount

## Upgrade to Paid (Optional)
For production use:
- Upgrade to Starter plan ($7/month) to prevent spin-down
- Larger database storage
- Custom domains
- Better performance
