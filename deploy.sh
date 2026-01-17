#!/bin/bash

echo "================================"
echo "Fleet Maintenance Deployment"
echo "================================"
echo ""
echo "This script will help you deploy to Render"
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit - ready for deployment"
fi

echo ""
echo "✓ Git repository ready"
echo ""
echo "Next steps:"
echo ""
echo "1. Push to GitHub:"
echo "   git remote add origin https://github.com/yourusername/your-repo.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "2. Follow the deployment guide in QUICK_DEPLOY_RENDER.md"
echo ""
echo "3. Or visit: https://render.com to get started"
echo ""
echo "================================"
