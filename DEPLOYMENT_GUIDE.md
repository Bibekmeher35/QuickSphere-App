# 🚀 QuickSphere Complete Deployment Guide

## Prerequisites
- ✅ GitHub account
- ✅ Render account (for backend)
- ✅ Vercel account (for provider-app)
- ✅ MongoDB Atlas account (for database)

---

## 📋 Quick Overview

1. **Database** → MongoDB Atlas (Free)
2. **Backend** → Render (Free)
3. **Provider Web App** → Vercel (Free)
4. **Client Mobile App** → Expo Go (Development)
5. **Admin Dashboard** → Vercel (Optional)

---

## STEP 1: Setup MongoDB Atlas (5 minutes)

### 1.1 Create Account
- Go to https://www.mongodb.com/cloud/atlas
- Sign up for free

### 1.2 Create Cluster
- Click "Build a Database"
- Choose **"Free"** tier (M0)
- Select region closest to you
- Cluster Name: `Cluster0`
- Click "Create"

### 1.3 Create Database User
- Go to "Database Access" (left sidebar)
- Click "Add New Database User"
- **Username**: `quicksphere`
- **Password**: Click "Autogenerate Secure Password" (SAVE THIS!)
- Database User Privileges: "Read and write to any database"
- Click "Add User"

### 1.4 Whitelist IP Addresses
- Go to "Network Access" (left sidebar)
- Click "Add IP Address"
- Click "Allow Access from Anywhere" (0.0.0.0/0)
- Click "Confirm"

### 1.5 Get Connection String
- Go to "Database" → Click "Connect"
- Choose "Connect your application"
- Driver: Node.js, Version: 5.5 or later
- Copy connection string:
```
mongodb+srv://quicksphere:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```
- Replace `<password>` with your actual password
- Add database name: `mongodb+srv://quicksphere:<password>@cluster0.xxxxx.mongodb.net/quicksphere?retryWrites=true&w=majority`

**SAVE THIS CONNECTION STRING!**

---

## STEP 2: Push Code to GitHub (3 minutes)

```bash
# Navigate to project
cd E:\QuickSphere-App

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - QuickSphere MVP"

# Create repository on GitHub
# Go to https://github.com/new
# Repository name: QuickSphere-App
# Make it Public or Private
# Don't initialize with README (we already have code)
# Click "Create repository"

# Add remote and push
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/QuickSphere-App.git
git push -u origin main
```

---

## STEP 3: Deploy Backend to Render (10 minutes)

### 3.1 Create Render Account
- Go to https://render.com
- Click "Get Started for Free"
- Sign up with GitHub

### 3.2 Create New Web Service
- Click "New +" → "Web Service"
- Click "Connect account" to connect GitHub
- Select "QuickSphere-App" repository
- Click "Connect"

### 3.3 Configure Service
```
Name: quicksphere-api
Root Directory: server
Environment: Node
Region: Choose closest to you (e.g., Oregon, Frankfurt)
Branch: main
Build Command: npm install
Start Command: npm start
Instance Type: Free
```

### 3.4 Add Environment Variables
Click "Advanced" → Scroll to "Environment Variables" → Click "Add Environment Variable"

Add these one by one:

```
MONGO_URI
Value: mongodb+srv://quicksphere:<password>@cluster0.xxxxx.mongodb.net/quicksphere?retryWrites=true&w=majority

JWT_SECRET
Value: quicksphere_jwt_secret_key_change_in_production_2024

RAZORPAY_KEY_ID
Value: rzp_test_your_key_id

RAZORPAY_KEY_SECRET
Value: your_razorpay_secret

PORT
Value: 5001

NODE_ENV
Value: production

ALLOWED_ORIGINS
Value: https://quicksphere-provider.vercel.app,http://localhost:8082,http://localhost:8083
```

### 3.5 Deploy
- Click "Create Web Service"
- Wait 5-10 minutes for deployment
- Watch the logs for any errors
- Once deployed, note your URL: `https://quicksphere-api.onrender.com`

### 3.6 Test Backend
Open in browser: `https://quicksphere-api.onrender.com/api/health`

Should see:
```json
{"status":"ok","timestamp":"2024-..."}
```

### 3.7 Seed Database (Important!)

```bash
# In your local terminal
cd E:\QuickSphere-App\server

# Create temporary .env file with production MongoDB
echo MONGO_URI=your_production_mongodb_uri > .env.prod

# Run seed script
node src/seed/seedData.js

# You should see:
# ✅ Services seeded
# ✅ Providers seeded
```

---

## STEP 4: Deploy Provider App to Vercel (5 minutes)

### 4.1 Create Vercel Account
- Go to https://vercel.com
- Click "Sign Up"
- Sign up with GitHub

### 4.2 Import Project
- Click "Add New..." → "Project"
- Click "Import" next to "QuickSphere-App" repository

### 4.3 Configure Project
```
Project Name: quicksphere-provider
Framework Preset: Other
Root Directory: provider-app
Build Command: npm run build:web
Output Directory: dist
Install Command: npm install
```

### 4.4 Add Environment Variables (Optional)
```
REACT_APP_API_URL
Value: https://quicksphere-api.onrender.com
```

### 4.5 Deploy
- Click "Deploy"
- Wait 2-3 minutes
- Once deployed, note your URL: `https://quicksphere-provider.vercel.app`

### 4.6 Test Provider App
- Open: `https://quicksphere-provider.vercel.app`
- Click "Register"
- Fill in provider details:
  - Name: Test Provider
  - Email: provider@test.com
  - Phone: 1234567890
  - Skills: electrician, plumber
  - Service area: Mumbai
  - Password: test123
- Click "Create Provider Account"
- Login with same credentials
- You should see the provider dashboard

---

## STEP 5: Update Backend CORS (If Needed)

If you get CORS errors, update backend environment variable on Render:

1. Go to Render dashboard
2. Click on "quicksphere-api" service
3. Go to "Environment" tab
4. Update `ALLOWED_ORIGINS`:
```
https://quicksphere-provider.vercel.app,https://quicksphere-provider-xxx.vercel.app,http://localhost:8082
```
5. Click "Save Changes"
6. Service will auto-redeploy

---

## STEP 6: Deploy Admin Dashboard to Vercel (Optional - 5 minutes)

### 6.1 Import Project
- Go to Vercel dashboard
- Click "Add New..." → "Project"
- Import "QuickSphere-App" again

### 6.2 Configure
```
Project Name: quicksphere-admin
Framework Preset: Vite
Root Directory: admin
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

### 6.3 Add Environment Variable
```
VITE_API_URL
Value: https://quicksphere-api.onrender.com
```

### 6.4 Deploy
- Click "Deploy"
- Note URL: `https://quicksphere-admin.vercel.app`

---

## STEP 7: Test Mobile Apps with Expo Go

### 7.1 Client App (Customer)

```bash
# Terminal 1 - Start client
cd E:\QuickSphere-App\client
npm start

# Scan QR code with Expo Go app on your phone
# Make sure phone and PC are on same WiFi
```

### 7.2 Provider App (Mobile)

```bash
# Terminal 2 - Start provider mobile
cd E:\QuickSphere-App\provider-app
npm start

# Scan QR code with Expo Go app
```

---

## 🎉 Deployment Complete!

### Your Live URLs:

- **Backend API**: `https://quicksphere-api.onrender.com`
- **Provider Web App**: `https://quicksphere-provider.vercel.app`
- **Admin Dashboard**: `https://quicksphere-admin.vercel.app` (if deployed)

### Test Accounts:

**Provider:**
- Email: provider@test.com
- Password: test123

**Customer:**
- Register via mobile app

---

## 📱 Share with Users

**For Service Providers:**
```
Web: https://quicksphere-provider.vercel.app
Mobile: Use Expo Go and scan QR code
```

**For Customers:**
```
Mobile: Use Expo Go and scan QR code
(Web version available at localhost:8083 for testing)
```

**For Admins:**
```
Web: https://quicksphere-admin.vercel.app
```

---

## 🔧 Troubleshooting

### Backend not responding
- Check Render logs
- Verify MongoDB connection string
- Check environment variables

### CORS errors
- Update ALLOWED_ORIGINS in Render
- Include your Vercel domain

### Mobile app can't connect
- Ensure backend is deployed and running
- Check API URL in api.js files
- Verify phone and PC on same WiFi (for local testing)

### Build fails on Vercel
- Check build logs
- Verify package.json scripts
- Check node version compatibility

---

## 🚀 Next Steps

1. ✅ Test all features end-to-end
2. ✅ Create test bookings
3. ✅ Test payment flow (Razorpay test mode)
4. ✅ Approve providers via admin dashboard
5. ✅ Share URLs with beta users

---

**Congratulations! Your QuickSphere MVP is now live! 🎉**
