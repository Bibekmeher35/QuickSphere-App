# 🗺️ Mapbox Token Required for Build

## ❌ Current Error:
```
401 Unauthorized - Mapbox requires authentication
```

## 🔑 Solution: Add Mapbox Token

### Step 1: Get Your Mapbox Token

1. Go to: https://account.mapbox.com/
2. Sign up or log in (FREE account)
3. Go to "Access tokens" page
4. Copy your **Secret token** (starts with `sk.`)

### Step 2: Add Token to EAS Build

**Option A: Use EAS Secrets (Recommended)**

```bash
cd provider-app
eas secret:create --scope project --name MAPBOX_DOWNLOADS_TOKEN --value sk.YOUR_TOKEN_HERE
```

Then update `eas.json`:
```json
{
  "build": {
    "production": {
      "env": {
        "MAPBOX_DOWNLOADS_TOKEN": "@MAPBOX_DOWNLOADS_TOKEN"
      }
    }
  }
}
```

**Option B: Direct in eas.json (Quick but less secure)**

Edit `provider-app/eas.json`:
```json
{
  "build": {
    "production": {
      "env": {
        "MAPBOX_DOWNLOADS_TOKEN": "sk.YOUR_ACTUAL_TOKEN_HERE"
      }
    }
  }
}
```

### Step 3: Build Again

```bash
cd provider-app
eas build -p android --profile production
```

---

## 🚀 Quick Setup (Copy & Paste)

```bash
# 1. Create EAS secret with your token
cd provider-app
eas secret:create --scope project --name MAPBOX_DOWNLOADS_TOKEN --value sk.YOUR_TOKEN_HERE

# 2. Build
eas build -p android --profile production
```

---

## 📝 Where to Get Token

1. **Mapbox Dashboard**: https://account.mapbox.com/access-tokens/
2. Click "Create a token"
3. Select "Secret token" 
4. Copy the token (starts with `sk.`)

---

## ⚠️ Important Notes

- Use **Secret token** (sk.*), not Public token (pk.*)
- Secret tokens are for downloads during build
- Public tokens are for runtime (already in app.json)
- Keep secret tokens private (don't commit to git)

---

## 🎯 After Adding Token

Build will succeed and download Mapbox SDK properly.

Your APK will have working maps! 🗺️
