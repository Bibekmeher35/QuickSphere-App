# 🔧 Client Connection Error - Troubleshooting Guide

## ❌ Error:
```
Failed to connect to /172.29.16.28(port 8081) from /100.120.161.85 (port 39308) after 10000ms
```

## 🔍 What This Means:

This is a **Metro Bundler connection error**, NOT an API error.
- Your phone/device (100.120.161.85) can't reach Metro bundler (172.29.16.28:8081)
- The backend API is working fine (quicksphere-api.onrender.com)

---

## ✅ Solutions:

### Solution 1: Restart Metro Bundler (Recommended)

```bash
# Kill all expo processes
killall -9 node

# Clear cache and restart
cd client
rm -rf .expo node_modules/.cache
npx expo start --clear --tunnel
```

Use `--tunnel` option to bypass network issues.

---

### Solution 2: Check Network Connection

**Both devices must be on the SAME WiFi network:**

1. Check Mac WiFi: System Preferences → Network
2. Check Phone WiFi: Settings → WiFi
3. Make sure both are on the same network

---

### Solution 3: Use Tunnel Mode

```bash
cd client
npx expo start --tunnel
```

This uses ngrok to create a tunnel (works on any network).

---

### Solution 4: Use Web Instead

```bash
cd client
npm run web
```

Open: http://localhost:8081

---

### Solution 5: Restart Everything

```bash
# Terminal 1 - Kill all
killall -9 node

# Terminal 2 - Start client
cd client
npx expo start --clear

# Scan QR code with Expo Go app
```

---

## 🎯 Quick Fix (Copy & Paste):

```bash
cd /Users/bibekmeher/Documents/COLLEGE/Projects/QuickSphere/client
killall -9 node
rm -rf .expo node_modules/.cache
npx expo start --clear --tunnel
```

Then scan the QR code with Expo Go app.

---

## 📱 Testing on Device:

### Option A: Expo Go App
1. Install Expo Go from Play Store/App Store
2. Scan QR code from terminal
3. App will load

### Option B: Web Browser
1. Run: `npm run web`
2. Open: http://localhost:8081
3. Test in browser

---

## ✅ Verify Backend is Working:

```bash
curl https://quicksphere-api.onrender.com/api/health
```

Should return: `{"ok":true}` ✅

---

## 🔍 Check What's Running:

```bash
# Check if expo is running
ps aux | grep expo

# Check port 8081
lsof -i:8081

# Kill specific port
lsof -ti:8081 | xargs kill -9
```

---

## 💡 Common Issues:

1. **Different WiFi networks** → Connect to same WiFi
2. **Firewall blocking** → Disable firewall temporarily
3. **VPN active** → Disable VPN
4. **Metro bundler crashed** → Restart with `--clear`
5. **Cache issues** → Delete `.expo` folder

---

## 🚀 Recommended: Use Tunnel Mode

Tunnel mode works regardless of network configuration:

```bash
cd client
npx expo start --tunnel
```

This is the most reliable method for development.

---

## ✅ After Fix:

Once connected, you should see:
- Metro bundler running
- QR code displayed
- App loads on device
- Backend API calls work (quicksphere-api.onrender.com)

The backend is already working, this is just a Metro bundler connection issue!
