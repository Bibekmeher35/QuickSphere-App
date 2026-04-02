# Deploy Provider App to Vercel

## Prerequisites
- Vercel account (sign up at https://vercel.com)
- Git repository with your code

## Step 1: Update API URL for Production

Update `src/api/api.js` to use production backend URL:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://your-backend-url.com';
```

## Step 2: Build Web Version Locally (Test)

```bash
cd E:\QuickSphere-App\provider-app
npm run build:web
```

This creates a `web-build` folder.

## Step 3: Deploy to Vercel

### Option A: Using Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
cd E:\QuickSphere-App\provider-app
vercel
```

### Option B: Using Vercel Dashboard

1. Push code to GitHub
2. Go to https://vercel.com/new
3. Import your repository
4. Configure:
   - Framework Preset: Other
   - Build Command: `npm run build:web`
   - Output Directory: `web-build`
   - Install Command: `npm install`
5. Add Environment Variable:
   - Name: `REACT_APP_API_URL`
   - Value: `https://your-backend-url.com`
6. Click "Deploy"

## Step 4: Update API URL in Code

Before deploying, update the API URL:

```javascript
// src/api/api.js
const API_BASE_URL = 'https://your-production-backend.onrender.com';
```

## Important Notes

⚠️ **Backend must be deployed first** (Render, Railway, or Heroku)
⚠️ **Update CORS settings** in backend to allow Vercel domain
⚠️ **This deploys web version only** - mobile apps need separate deployment

## Vercel Configuration

The `vercel.json` file is already configured:
```json
{
  "buildCommand": "npx expo export:web",
  "outputDirectory": "web-build",
  "devCommand": "npx expo start --web",
  "installCommand": "npm install"
}
```

## After Deployment

Your provider app will be available at:
`https://provider-app-xxx.vercel.app`

Share this URL with service providers to access the dashboard.
