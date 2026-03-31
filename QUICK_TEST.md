# ✅ QUICK VERIFICATION STEPS

## Your Current Setup
- **IP Address**: `10.18.189.110` ✅ (Already configured in api.js)
- **Backend Port**: `5001`
- **Test URL**: `http://10.18.189.110:5001/api/test`

---

## 🚀 Test Right Now (3 Steps)

### 1️⃣ Start Backend
```bash
cd server
npm run dev
```

Wait for:
```
✅ Server running on port 5001
✅ MongoDB connected
```

### 2️⃣ Test in Phone Browser
Open Safari/Chrome on your phone and go to:
```
http://10.18.189.110:5001/api/test
```

**Expected Result**:
```json
{
  "message": "Backend connected ✅",
  "timestamp": "...",
  "server": "QuickSphere API"
}
```

### 3️⃣ Run App and Check Logs
```bash
cd client
npm start
```

**Watch terminal for**:
```
🔍 Testing backend connection to: http://10.18.189.110:5001
✅ Backend connected: { message: 'Backend connected ✅' }
```

---

## 📱 What to Look For in App

### When app starts:
```
🚀 API REQUEST: GET /api/test
✅ API RESPONSE: /api/test → 200
✅ Backend connected: {...}
```

### When you login:
```
🚀 API REQUEST: POST /api/auth/login
📤 Data: { email: '...', password: '...', role: 'customer' }
✅ API RESPONSE: /api/auth/login → 200
```

### If connection fails:
```
❌ NETWORK ERROR: No response received
Check: Same WiFi? Backend running? Correct IP?
```

---

## ❌ Troubleshooting

### "Can't reach page" in browser
- Check WiFi (same network?)
- Backend running?
- Try: `http://10.18.189.110:5001/api/health`

### "Network request failed" in app
- Clear Expo cache: `npm start -- --clear`
- Restart app
- Check IP hasn't changed: `bash get-ip.sh`

### Works in browser, not in app
- Restart Expo dev server
- Check console logs for specific error
- Verify `api.js` has correct IP

---

## 🎯 Success Indicators

✅ Browser shows JSON response  
✅ Terminal shows "Backend connected ✅"  
✅ Login/register works  
✅ No "Network request failed" errors  

---

## 📞 Quick Commands

```bash
# Get current IP
bash get-ip.sh

# Start backend
cd server && npm run dev

# Start app
cd client && npm start

# Clear cache
cd client && npm start -- --clear
```

---

**Ready to test? Start with step 1️⃣ above!**
