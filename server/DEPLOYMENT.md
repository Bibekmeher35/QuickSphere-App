# 🚀 Backend Deployment Guide

## ✅ Pre-Deployment Checklist

Your backend is ready for deployment with these updates:

1. ✅ `package.json` has correct start script
2. ✅ Server listens on `0.0.0.0` (required for Render)
3. ✅ PORT from environment variable
4. ✅ CORS configured for production
5. ✅ `.env.example` created
6. ✅ Error handling in place

---

## 🎯 Deploy to Render (Free)

### Step 1: Push to GitHub

```bash
cd /Users/bibekmeher/Documents/COLLEGE/Projects/QuickSphere
git add .
git commit -m "Prepare backend for deployment"
git push origin main
```

### Step 2: Create Render Account

1. Go to https://render.com
2. Sign up with GitHub

### Step 3: Create Web Service

1. Click **New +** → **Web Service**
2. Connect your GitHub repository
3. Configure:

**Basic Settings:**
- Name: `quicksphere-api`
- Region: `Singapore` (closest to you)
- Branch: `main`
- Root Directory: `server`
- Runtime: `Node`

**Build & Deploy:**
- Build Command: `npm install`
- Start Command: `npm start`

**Instance Type:**
- Select: `Free`

### Step 4: Add Environment Variables

Click **Environment** tab and add:

```
PORT=5001
MONGO_URI=mongodb+srv://bibek:Bibek123@cluster70736.ya3tcqy.mongodb.net/quicksphere
JWT_SECRET=bbbbbbiiiiiibbbbbbeeeeeekkkkkk
RAZORPAY_KEY_ID=rzp_test_SX3wLj9KjK3Bqz
RAZORPAY_KEY_SECRET=g6XqJK1VOHE5di0tP31L1SjV
ADMIN_EMAIL=bibekmeher35@gmail.com
ADMIN_PASSWORD=Bibek123
NODE_ENV=production
```

### Step 5: Deploy

1. Click **Create Web Service**
2. Wait 3-5 minutes for deployment
3. Your API will be live at: `https://quicksphere-api.onrender.com`

---

## 🧪 Test Your Deployment

Once deployed, test with:

```bash
# Health check
curl https://quicksphere-api.onrender.com/api/health

# Register user
curl -X POST https://quicksphere-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"test123","phone":"1234567890"}'
```

---

## ⚠️ Important Notes

1. **Cold Starts**: Free tier sleeps after 15 min inactivity
   - First request takes ~30 seconds to wake up
   - Subsequent requests are fast

2. **MongoDB Atlas**: Already configured and working
   - Your connection string is valid
   - 512MB free storage

3. **CORS**: Currently allows all origins
   - To restrict, add `ALLOWED_ORIGINS=https://yourapp.com` in Render

4. **Logs**: View real-time logs in Render dashboard

---

## 🔄 Auto-Deploy

Render automatically redeploys when you push to GitHub:

```bash
git add .
git commit -m "Update feature"
git push
# Render auto-deploys in ~2 minutes
```

---

## 📱 Update Client Apps

After deployment, update API URLs in:

1. **Customer App**: `client/src/api/index.js`
2. **Provider App**: `provider-app/src/api/index.js`
3. **Admin Panel**: `admin/src/api.js`

Change:
```javascript
baseURL: 'http://10.18.189.110:5001'
```

To:
```javascript
baseURL: 'https://quicksphere-api.onrender.com'
```

---

## 🆘 Troubleshooting

**Build fails?**
- Check Render logs
- Ensure `server/package.json` has all dependencies

**Can't connect?**
- Verify MongoDB Atlas allows `0.0.0.0/0` IP
- Check environment variables are set

**500 errors?**
- View logs in Render dashboard
- Check MongoDB connection string

---

## 🎉 Next Steps

1. Deploy backend to Render
2. Get your live API URL
3. Update client apps with new URL
4. Test end-to-end flow
5. Deploy frontend (Expo/Netlify)
