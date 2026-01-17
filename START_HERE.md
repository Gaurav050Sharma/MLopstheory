# 🚀 DEPLOYMENT CHECKLIST - Follow These Steps

Your code is ready! Just follow these steps in order.

---

## ✅ STEP 1: Create GitHub Account (if you don't have one)
Go to: https://github.com/signup
- Sign up with your email
- Verify your email

---

## ✅ STEP 2: Create New Repository on GitHub

1. Go to: https://github.com/new
2. **Repository name:** `fleet-maintenance-system`
3. **Description:** Fleet Maintenance & Service Management System
4. **Visibility:** Public (or Private)
5. **DO NOT** check any boxes (no README, no .gitignore, no license)
6. Click **"Create repository"**

---

## ✅ STEP 3: Push Your Code to GitHub

After creating the repo, GitHub will show you commands. Use these:

```powershell
# In your PowerShell (already in the project directory):
git remote add origin https://github.com/YOUR-USERNAME/fleet-maintenance-system.git
git branch -M main
git push -u origin main
```

**Replace `YOUR-USERNAME` with your actual GitHub username!**

Example: If your username is `john123`, use:
```
git remote add origin https://github.com/john123/fleet-maintenance-system.git
```

---

## ✅ STEP 4: Deploy Backend on Render

1. **Go to:** https://render.com
2. **Sign up** using your GitHub account (easiest way)
3. Click **"New +"** in top right
4. Select **"Web Service"**

### 4a. Connect Repository
- Click **"Connect a repository"**
- Select **"fleet-maintenance-system"**
- Click **"Connect"**

### 4b. Configure Service
Fill in these settings:
- **Name:** `fleet-maintenance-api` (or any name you like)
- **Region:** Choose closest to your location
- **Branch:** `main`
- **Root Directory:** `backend`
- **Runtime:** `Python 3`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
- **Instance Type:** `Free`

### 4c. Add Persistent Disk (IMPORTANT!)
Scroll down to **"Disks"** section:
- Click **"Add Disk"**
- **Name:** `sqlite-data`
- **Mount Path:** `/data`
- **Size:** `1` GB
- Click **"Save"**

### 4d. Add Environment Variables
Scroll to **"Environment Variables"** section and add these:

| KEY | VALUE |
|-----|-------|
| `DATABASE_URL` | `sqlite:////data/fleet_maintenance.db` |
| `SECRET_KEY` | `change-this-to-random-string-abc123xyz789` |
| `ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` |
| `CORS_ORIGINS` | `https://fleet-maintenance-frontend.onrender.com` |

**Note:** Change the SECRET_KEY to any random string (mix of letters and numbers)

### 4e. Deploy
- Click **"Create Web Service"**
- Wait 3-5 minutes for deployment
- **IMPORTANT:** Copy your backend URL (e.g., `https://fleet-maintenance-api.onrender.com`)

---

## ✅ STEP 5: Initialize Database

After backend is deployed:

1. In your Render dashboard, click on your backend service
2. Click **"Shell"** tab (on the left menu)
3. Wait for shell to connect
4. Run this command:
```bash
python create_initial_data.py
```

You should see:
```
Creating admin user...
Admin user created: admin@fleet.com / admin123
Creating technician user...
...
```

---

## ✅ STEP 6: Deploy Frontend on Render

1. Still in Render dashboard, click **"New +"**
2. Select **"Static Site"**

### 6a. Connect Repository
- Select **"fleet-maintenance-system"** (same repo)
- Click **"Connect"**

### 6b. Configure Static Site
Fill in these settings:
- **Name:** `fleet-maintenance-frontend`
- **Branch:** `main`
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`

### 6c. Add Environment Variable
In **"Environment Variables"**:

| KEY | VALUE |
|-----|-------|
| `VITE_API_URL` | Paste your backend URL from Step 4 |

Example: `https://fleet-maintenance-api-abc123.onrender.com`

### 6d. Deploy
- Click **"Create Static Site"**
- Wait 3-5 minutes
- **Copy your frontend URL** (e.g., `https://fleet-maintenance-frontend.onrender.com`)

---

## ✅ STEP 7: Update CORS in Backend

1. Go back to your **backend service** in Render
2. Click **"Environment"** tab
3. Find the `CORS_ORIGINS` variable
4. **Update it** with your actual frontend URL from Step 6
5. Click **"Save Changes"**
6. Backend will automatically redeploy (wait 2-3 minutes)

---

## ✅ STEP 8: Test Your Deployed App! 🎉

1. Open your frontend URL from Step 6
2. You should see the login page
3. Login with:
   - **Email:** `admin@fleet.com`
   - **Password:** `admin123`

4. Test the features:
   - Add a vehicle
   - Create a service record
   - View dashboard

---

## 🎊 SUCCESS! Your app is deployed and running!

### Your Deployed URLs:
- **Frontend:** https://fleet-maintenance-frontend.onrender.com
- **Backend API:** https://fleet-maintenance-api.onrender.com
- **API Docs:** https://fleet-maintenance-api.onrender.com/docs

### User Accounts Created:
- **Admin:** admin@fleet.com / admin123
- **Technician:** tech@fleet.com / tech123
- **User:** user@fleet.com / user123

---

## 📝 Important Notes

⚠️ **Free Tier Behavior:**
- Apps spin down after 15 minutes of inactivity
- First request after sleep takes 30-60 seconds to wake up
- This is normal on free tier!

💡 **Data Persistence:**
- Your data is safe! The persistent disk keeps your database
- Data survives deployments and restarts

🔄 **Auto-Deployment:**
- Push to GitHub main branch = automatic deployment on Render
- Perfect for continuous deployment!

---

## 🐛 Troubleshooting

### "Cannot connect to backend"
✓ Check that CORS_ORIGINS in backend matches your frontend URL exactly
✓ Make sure backend is running (check Render logs)

### "Database locked" error
✓ Normal for SQLite under heavy load
✓ For production traffic, consider upgrading to PostgreSQL

### Login not working
✓ Make sure you ran `python create_initial_data.py` in backend shell
✓ Check backend logs for errors

### App takes long to load
✓ Normal on free tier after inactivity (30-60 seconds to wake up)
✓ Upgrade to paid plan ($7/month) to prevent spin-down

---

## 🚀 Next Steps

1. Share your app URL with others!
2. Customize the branding
3. Add more features
4. Consider upgrading to paid plan for better performance

---

## 💰 Costs

**Current Setup: 100% FREE!**
- Render free tier: $0/month
- 750 hours of runtime/month
- 1 GB disk storage
- Perfect for testing and small projects

**To upgrade (optional):**
- Starter plan: $7/month (no spin-down, better performance)
- More storage: +$0.25/GB/month

---

## Need Help?

- Check the logs in Render dashboard
- Review [DEPLOY_SQLITE.md](DEPLOY_SQLITE.md) for detailed explanations
- Backend API docs: Your-Backend-URL/docs

**Good luck with your deployment! 🎉**
