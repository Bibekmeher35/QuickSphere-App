# 📱 Mobile Backend Connection Testing Guide

## 🎯 Quick Start

### Step 1: Get Your IP Address
```bash
# Run this from project root
./get-ip.sh
```

This will show your laptop's IP address (e.g., `192.168.1.5`)

### Step 2: Update API Configuration

Open `client/src/api/api.js` and update:
```javascript
const PHYSICAL_DEVICE_URL = 'http://YOUR_IP_HERE:5001';
```

Example:
```javascript
const PHYSICAL_DEVICE_URL = 'http://192.168.1.5:5001';
```

### Step 3: Start Backend
```bash
cd server
npm run dev
```

You should see:
```
Server running on port 5001
MongoDB connected
```

### Step 4: Test in Mobile Browser

On your phone, open browser and go to:
```
http://YOUR_IP:5001/api/test
```

✅ **Success**: You'll see JSON response:
```json
{
  "message": "Backend connected ✅",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "server": "QuickSphere API"
}
```

❌ **Failed**: "Can't reach this page" or timeout
- Check WiFi connection
- Verify IP address is correct
- Check firewall settings

### Step 5: Run App and Check Logs

```bash
cd client
npm start
```

Watch the terminal for connection logs:
```
🔍 Testing backend connection to: http://192.168.1.5:5001
✅ Backend connected: { message: 'Backend connected ✅', ... }
```

---

## 🔍 Debugging Tools Added

### 1. Automatic Connection Test
When the app starts, it automatically tests backend connection and logs results.

### 2. Request/Response Interceptors
All API calls now log:
- 🚀 Request details (method, URL, data)
- ✅ Successful responses
- ❌ Error details with troubleshooting hints

### 3. Connection Test Screen
A dedicated screen to test connectivity (optional, can be added to navigation).

---

## 🐛 Common Issues & Fixes

### Issue 1: "Network request failed"
**Cause**: Phone can't reach laptop

**Fix**:
- ✓ Both on same WiFi network
- ✓ Using laptop IP, not `localhost`
- ✓ Backend is running
- ✓ Correct port (5001)

### Issue 2: "Timeout"
**Cause**: Firewall blocking connection

**Fix (macOS)**:
```bash
# Temporarily disable firewall
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate off

# Re-enable after testing
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --setglobalstate on
```

Or allow Node.js in System Preferences → Security & Privacy → Firewall

### Issue 3: "Connection refused"
**Cause**: Backend not running or wrong port

**Fix**:
- Check backend terminal for errors
- Verify port 5001 in server logs
- Try restarting backend

### Issue 4: Works in browser but not in app
**Cause**: CORS or app configuration issue

**Fix**:
- Check API base URL in `api.js`
- Clear app cache and rebuild
- Check console logs for specific error

---

## 📊 Reading the Logs

### Successful Request:
```
🚀 API REQUEST: POST /api/auth/login
📤 Data: { email: 'test@example.com', ... }
✅ API RESPONSE: /api/auth/login → 200
```

### Network Error:
```
🚀 API REQUEST: POST /api/auth/login
❌ NETWORK ERROR: No response received
Check: Same WiFi? Backend running? Correct IP?
```

### API Error:
```
🚀 API REQUEST: POST /api/auth/login
❌ API ERROR: 401 { error: 'Invalid credentials' }
```

---

## 🧪 Manual Testing Checklist

- [ ] Run `./get-ip.sh` to get current IP
- [ ] Update `PHYSICAL_DEVICE_URL` in `api.js`
- [ ] Start backend server
- [ ] Test `/api/test` endpoint in mobile browser
- [ ] Start Expo app
- [ ] Check console for connection test logs
- [ ] Try login/register
- [ ] Verify API request/response logs appear

---

## 🚀 Advanced: Using ngrok (Optional)

If you need to test from different networks:

```bash
# Install ngrok
brew install ngrok

# Start tunnel
ngrok http 5001
```

Update API URL to ngrok URL:
```javascript
const PHYSICAL_DEVICE_URL = 'https://abc123.ngrok.io';
```

---

## 💡 Pro Tips

1. **Keep terminal visible** while testing to see real-time logs
2. **Test in browser first** before testing in app
3. **Check WiFi name** on both devices to confirm same network
4. **Restart Expo** after changing API URL
5. **Use Connection Test Screen** for quick verification

---

## 📝 What Was Added

### Backend (`server/src/app.js`)
- `/api/test` endpoint for connection verification

### Frontend (`client/src/api/api.js`)
- Request/response interceptors for debugging
- `testBackendConnection()` function
- Detailed error logging

### Frontend (`client/src/context/AuthContext.js`)
- Automatic connection test on app load

### New Screen (`client/src/screens/ConnectionTestScreen.js`)
- Visual connection testing interface
- Real-time logs
- Troubleshooting tips

---

## 🎯 Next Steps

1. Run `./get-ip.sh`
2. Update IP in `api.js`
3. Start backend
4. Test in mobile browser
5. Run app and check logs

If you see "✅ Backend connected" in logs, you're all set! 🚀
