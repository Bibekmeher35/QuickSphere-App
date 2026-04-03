# 📱 EAS Build Guide - Provider App APK

## 🎯 Overview
This guide will help you build an APK file for the QuickSphere Provider App using EAS (Expo Application Services).

---

## 📋 Prerequisites

### 1. Install EAS CLI
```bash
npm install -g eas-cli
```

### 2. Login to Expo Account
```bash
eas login
```
If you don't have an account, create one at https://expo.dev

### 3. Configure Project
The `eas.json` file has been created with the following build profiles:
- **preview**: For testing (APK)
- **production**: For release (APK)

---

## 🚀 Build APK - Step by Step

### Option 1: Preview Build (Recommended for Testing)

```bash
cd provider-app
eas build --platform android --profile preview
```

**What happens:**
1. EAS will ask if you want to configure the project (select Yes)
2. It will generate Android credentials automatically
3. Build will start on EAS servers (takes 10-20 minutes)
4. You'll get a download link when complete

### Option 2: Production Build

```bash
cd provider-app
eas build --platform android --profile production
```

---

## 🔧 Build Configuration Details

### Current `eas.json` Configuration:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

**Key Points:**
- `buildType: "apk"` - Generates APK (not AAB)
- `distribution: "internal"` - For preview builds only
- Production builds can be uploaded to Play Store

---

## 📦 Complete Build Process

### Step 1: Navigate to Provider App
```bash
cd /Users/bibekmeher/Documents/COLLEGE/Projects/QuickSphere/provider-app
```

### Step 2: Install EAS CLI (if not installed)
```bash
npm install -g eas-cli
```

### Step 3: Login to Expo
```bash
eas login
```

### Step 4: Configure Build (First Time Only)
```bash
eas build:configure
```

### Step 5: Start Build
```bash
# For testing/preview
eas build --platform android --profile preview

# OR for production
eas build --platform android --profile production
```

### Step 6: Wait for Build
- Build process takes 10-20 minutes
- You can monitor progress in terminal
- Or check status at: https://expo.dev/accounts/[your-account]/projects/provider-app/builds

### Step 7: Download APK
Once complete, you'll get a download link:
```
✔ Build finished
https://expo.dev/artifacts/eas/[build-id].apk
```

---

## 🔑 Environment Variables

If your app needs environment variables (API URLs, keys), create `.env` file:

```bash
# provider-app/.env
API_URL=https://your-backend-url.com
MAPBOX_TOKEN=your_mapbox_token
```

Then update `eas.json`:
```json
{
  "build": {
    "preview": {
      "env": {
        "API_URL": "https://your-backend-url.com"
      },
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

---

## 🛠️ Local Build (Alternative Method)

If you want to build locally instead of using EAS cloud:

### Step 1: Install Dependencies
```bash
cd provider-app
npm install
```

### Step 2: Prebuild Android
```bash
npx expo prebuild --platform android
```

### Step 3: Build APK Locally
```bash
cd android
./gradlew assembleRelease
```

### Step 4: Find APK
```
provider-app/android/app/build/outputs/apk/release/app-release.apk
```

---

## 📱 Install APK on Device

### Method 1: Direct Install
1. Transfer APK to your Android device
2. Enable "Install from Unknown Sources" in Settings
3. Tap the APK file to install

### Method 2: ADB Install
```bash
adb install path/to/app.apk
```

---

## 🐛 Troubleshooting

### Issue: "eas: command not found"
```bash
npm install -g eas-cli
# or
yarn global add eas-cli
```

### Issue: Build fails with "No credentials"
```bash
eas credentials
# Select Android > Generate new keystore
```

### Issue: "MAPBOX_TOKEN not found"
Add to `app.json`:
```json
{
  "expo": {
    "extra": {
      "MAPBOX_TOKEN": "your_actual_token_here"
    }
  }
}
```

### Issue: Build takes too long
- EAS cloud builds take 10-20 minutes (normal)
- Check build status: `eas build:list`
- View logs: `eas build:view [build-id]`

---

## 📊 Build Profiles Comparison

| Profile | Use Case | Build Type | Distribution |
|---------|----------|------------|--------------|
| **preview** | Testing | APK | Internal |
| **production** | Release | APK | Store/Internal |
| **development** | Dev Client | APK | Internal |

---

## 🎯 Quick Commands Reference

```bash
# Login
eas login

# Configure project
eas build:configure

# Build preview APK
eas build -p android --profile preview

# Build production APK
eas build -p android --profile production

# Check build status
eas build:list

# View specific build
eas build:view [build-id]

# Download build
eas build:download [build-id]

# Cancel build
eas build:cancel [build-id]
```

---

## 📝 Important Notes

1. **First Build**: Takes longer (15-25 min) as it generates credentials
2. **Subsequent Builds**: Faster (10-15 min)
3. **APK Size**: Typically 40-80 MB depending on dependencies
4. **Credentials**: EAS manages signing keys automatically
5. **Updates**: Use `eas update` for OTA updates without rebuilding

---

## 🔐 App Signing

EAS automatically handles:
- Keystore generation
- App signing
- Credential management

To manage manually:
```bash
eas credentials
```

---

## 🚀 After Build Success

1. **Download APK** from the provided link
2. **Test on device** before distributing
3. **Share APK** via:
   - Google Drive
   - Firebase App Distribution
   - Direct download link from EAS

---

## 📱 Distribution Options

### Option 1: Direct APK Distribution
- Share download link from EAS
- Users install directly

### Option 2: Firebase App Distribution
```bash
npm install -g firebase-tools
firebase appdistribution:distribute path/to/app.apk
```

### Option 3: Google Play Store
- Build with `production` profile
- Upload to Play Console
- Submit for review

---

## ✅ Checklist Before Building

- [ ] All dependencies installed
- [ ] `app.json` configured correctly
- [ ] Environment variables set (if needed)
- [ ] EAS CLI installed
- [ ] Logged into Expo account
- [ ] `eas.json` created
- [ ] Backend API is accessible
- [ ] Mapbox token configured

---

## 🎉 Success!

Once your build completes, you'll have:
- ✅ Installable APK file
- ✅ Download link valid for 30 days
- ✅ Build artifacts stored on EAS
- ✅ Ready to distribute to testers

---

**Need Help?**
- EAS Docs: https://docs.expo.dev/build/introduction/
- Expo Forums: https://forums.expo.dev/
- Discord: https://chat.expo.dev/

**Build Time**: ~15 minutes
**APK Size**: ~50-80 MB
**Valid For**: 30 days (download link)
