# 📦 Build QuickSphere Customer App APK

## ✅ Pre-Build Checklist

Your app is now configured:
- ✅ App name: **QuickSphere**
- ✅ Package: `com.quicksphere.customer`
- ✅ Backend URL: `https://quicksphere-api.onrender.com`
- ✅ Permissions: Location, Internet
- ✅ EAS config created

---

## 🚀 Build APK (Step-by-Step)

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

**Create account if needed:** https://expo.dev/signup

### Step 3: Configure Project

```bash
cd /Users/bibekmeher/Documents/COLLEGE/Projects/QuickSphere/client

# Link project to EAS
eas build:configure
```

**When prompted:**
- Press **Enter** to accept defaults
- It will update `app.json` with project ID

### Step 4: Build APK

```bash
eas build --platform android --profile preview
```

**What happens:**
1. Code uploads to Expo servers
2. Builds APK in cloud (~5-10 minutes)
3. Gives you download link

**Example output:**
```
✔ Build finished
📦 Download: https://expo.dev/artifacts/eas/abc123.apk
```

### Step 5: Download & Install

1. Click the download link
2. Transfer APK to Android phone
3. Install (enable "Install from unknown sources")
4. Open QuickSphere app
5. Test registration, booking, payment!

---

## 🔍 Check Build Status

```bash
eas build:list
```

Or visit: https://expo.dev/accounts/[your-username]/projects/quicksphere/builds

---

## 📱 Test Checklist

After installing APK:

- [ ] App opens without crash
- [ ] Register new account
- [ ] Login works
- [ ] Browse services
- [ ] Search providers
- [ ] Create booking
- [ ] Make payment (Razorpay)
- [ ] View booking history
- [ ] Submit review

---

## ⚠️ Common Issues

### Build fails with "Invalid credentials"
```bash
eas logout
eas login
eas build --platform android --profile preview
```

### "Mapbox token missing"
Add to your environment:
```bash
export MAPBOX_TOKEN=your_mapbox_token
```

Or build without maps temporarily (remove from plugins in app.json)

### APK won't install
- Enable "Install from unknown sources" in Android settings
- Check Android version (needs 5.0+)

---

## 🎯 Build Profiles Explained

| Profile | Type | Use Case |
|---------|------|----------|
| `preview` | APK | Testing on devices (what you want) |
| `production` | AAB | Google Play Store upload |
| `development` | Dev Client | Development with hot reload |

---

## 🔄 Rebuild After Changes

When you update code:

```bash
cd client
eas build --platform android --profile preview
```

New APK link will be generated. Download and reinstall.

---

## 💰 EAS Build Limits

**Free tier:**
- 30 builds/month
- Unlimited for open-source projects

**Paid ($29/month):**
- Unlimited builds
- Faster build times
- Priority queue

---

## 🎉 Next Steps

1. **Build APK** with commands above
2. **Test on phone** thoroughly
3. **Share with friends** for feedback
4. **Build provider app** (same process in `provider-app/`)
5. **Publish to Play Store** (use `production` profile)

---

## 📞 Need Help?

**EAS Build Docs:** https://docs.expo.dev/build/setup/

**Check logs if build fails:**
```bash
eas build:view [build-id]
```

---

## 🚀 Quick Commands Reference

```bash
# Build APK
eas build --platform android --profile preview

# Check status
eas build:list

# View specific build
eas build:view [build-id]

# Cancel build
eas build:cancel
```

---

**Ready to build? Run the commands above!** 🎯
