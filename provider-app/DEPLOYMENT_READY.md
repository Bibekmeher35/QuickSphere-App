# ✅ Provider App - Vercel Deployment Guide

## Status: Ready for Deployment

The provider-app has been verified and is web-compatible.

---

## Quick Deploy Steps

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push to GitHub**
   ```bash
   cd E:\QuickSphere-App
   git add .
   git commit -m "Provider app ready for deployment"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Set Root Directory: `provider-app`
   - Framework Preset: Other
   - Build Command: `npm run build:web`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Add Environment Variables** (if needed)
   - Name: `REACT_APP_API_URL`
   - Value: `https://quicksphere-api.onrender.com`

4. Click **Deploy**

---

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
cd E:\QuickSphere-App\provider-app
vercel --prod
```

---

## Configuration Files

### ✅ vercel.json
```json
{
  "buildCommand": "npx expo export --platform web",
  "outputDirectory": "dist",
  "devCommand": "npx expo start --web",
  "installCommand": "npm install"
}
```

### ✅ package.json scripts
```json
{
  "web": "expo start --web",
  "build:web": "expo export --platform web"
}
```

---

## What Was Fixed for Web Compatibility

1. ✅ **LinearGradient** - Made web-compatible with fallback
2. ✅ **API URL** - Already configured for production: `https://quicksphere-api.onrender.com`
3. ✅ **Build command** - Updated to use `expo export --platform web`
4. ✅ **Output directory** - Set to `dist`
5. ✅ **All screens** - Verified web-compatible (no native-only modules)

---

## After Deployment

Your provider app will be live at:
```
https://provider-app-xxx.vercel.app
```

Share this URL with service providers to:
- Register as providers
- Manage bookings
- Track earnings
- Update profile

---

## Testing Locally

Before deploying, test the build:

```bash
cd E:\QuickSphere-App\provider-app

# Build for web
npm run build:web

# Serve locally (install serve if needed)
npx serve dist
```

Open http://localhost:3000 to test.

---

## Important Notes

⚠️ **Backend must be deployed first** - Already done at `https://quicksphere-api.onrender.com`

⚠️ **CORS Configuration** - Ensure backend allows your Vercel domain:
```javascript
// In backend server
cors({
  origin: ['https://provider-app-xxx.vercel.app', 'http://localhost:8082']
})
```

⚠️ **This is web-only** - Mobile apps (Android/iOS) need separate deployment via EAS Build or app stores

---

## Deployment Checklist

- [x] Code is web-compatible
- [x] Build command works (`npm run build:web`)
- [x] API URL configured for production
- [x] vercel.json created
- [ ] Push code to GitHub
- [ ] Deploy on Vercel
- [ ] Test deployed app
- [ ] Update backend CORS if needed

---

**Ready to deploy! 🚀**
