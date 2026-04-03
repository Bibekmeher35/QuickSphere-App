# 🚀 Quick Start - Build Provider App APK

## ⚡ Fastest Way (Recommended)

```bash
cd provider-app
./build-apk.sh
```

Select option 1 for testing or option 2 for production.

---

## 📱 Manual Build Commands

### Preview Build (Testing)
```bash
cd provider-app
eas build --platform android --profile preview
```

### Production Build (Release)
```bash
cd provider-app
eas build --platform android --profile production
```

---

## ✅ Current Status

- ✅ EAS CLI installed
- ✅ Logged in as: bibek35 (bibekmeher35@gmail.com)
- ✅ eas.json configured
- ✅ Project ID: 952d716e-d83c-40ee-8037-948b284389ea
- ✅ Ready to build!

---

## ⏱️ Build Time

- First build: ~15-20 minutes
- Subsequent builds: ~10-15 minutes

---

## 📥 After Build

1. Download APK from the link provided
2. Transfer to Android device
3. Enable "Install from Unknown Sources"
4. Install and test

---

## 🔍 Useful Commands

```bash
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

## 📚 Full Documentation

See `EAS_BUILD_GUIDE.md` for complete details.

---

## 🎯 Ready to Build?

Run this command now:

```bash
cd provider-app && eas build -p android --profile preview
```

This will start building your APK! ⚡
