@echo off
echo ========================================
echo Fleet Maintenance Deployment Helper
echo ========================================
echo.
echo This will guide you through deployment!
echo.
echo Step 1: Check Git Status
echo ----------------------------------------
git status
echo.
echo Step 2: Make sure you have a GitHub account
echo ----------------------------------------
echo Go to: https://github.com/signup
echo Press any key after creating your account...
pause >nul
echo.
echo Step 3: Create a new repository on GitHub
echo ----------------------------------------
echo Go to: https://github.com/new
echo.
echo Repository settings:
echo   Name: fleet-maintenance-system
echo   Public or Private: Your choice
echo   DO NOT initialize with README
echo.
echo Press any key after creating the repository...
pause >nul
echo.
echo Step 4: Enter your GitHub username
echo ----------------------------------------
set /p username="Enter your GitHub username: "
echo.
echo Step 5: Push code to GitHub
echo ----------------------------------------
echo Running commands...
git remote add origin https://github.com/%username%/fleet-maintenance-system.git 2>nul
git branch -M main
git push -u origin main
echo.
if errorlevel 1 (
    echo.
    echo If you see an error, it might be because:
    echo 1. Remote already exists - that's OK!
    echo 2. You need to authenticate with GitHub
    echo.
    echo Try this command manually:
    echo git push -u origin main
    echo.
) else (
    echo ========================================
    echo SUCCESS! Code pushed to GitHub!
    echo ========================================
    echo.
    echo Your repository:
    echo https://github.com/%username%/fleet-maintenance-system
    echo.
)
echo.
echo Step 6: Deploy on Render
echo ----------------------------------------
echo 1. Go to: https://render.com
echo 2. Sign up using your GitHub account
echo 3. Follow the instructions in START_HERE.md
echo.
echo Opening START_HERE.md now...
start START_HERE.md
echo.
echo Press any key to exit...
pause >nul
