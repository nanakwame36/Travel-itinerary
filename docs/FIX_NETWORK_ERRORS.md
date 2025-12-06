# Fixing Network Errors on Android Emulator

## ⚠️ Error: "Network request failed"

This means the Android emulator can't reach your backend server.

## ✅ I Fixed the API Config

I updated `src/utils/apiConfig.js` to use `10.0.2.2` for Android emulator (instead of `localhost`).

## 🔧 Steps to Fix:

### Step 1: Make Sure Backend is Running

**Check if backend server is running:**

1. **Look for backend terminal window**
   - Should show: `🚀 Server running on http://0.0.0.0:3000`

2. **If not running, start it:**
   ```bash
   cd backend
   npm start
   ```

3. **Verify it's working:**
   - Open browser: `http://localhost:3000/api/health`
   - Should see: `{"status":"OK","message":"Travel Itinerary API is running"}`

### Step 2: Reload the App

**The app needs to reload to pick up the config changes:**

1. **In your development build app:**
   - Shake device (or press `Ctrl+M` in emulator)
   - Tap "Reload"
   - OR close and reopen the app

2. **Or restart dev server:**
   ```bash
   # Stop current server (Ctrl+C)
   npm start
   # Then reconnect app
   ```

### Step 3: Verify Connection

**After reload, check logs:**
- Network errors should stop
- You should see successful API calls
- Trips should load

## 🆘 Still Not Working?

### Check 1: Backend Port
- Make sure backend is on port 3000
- Check backend terminal for port number

### Check 2: Firewall
- Windows Firewall might be blocking
- Try temporarily disabling firewall to test

### Check 3: API URL
- The app should now use: `http://10.0.2.2:3000/api`
- Check logs to see what URL it's trying

### Check 4: Backend CORS
- Backend needs to allow requests from emulator
- Check backend CORS settings

## 📋 Quick Checklist

- [ ] Backend server running on port 3000?
- [ ] Can access `http://localhost:3000/api/health` in browser?
- [ ] App reloaded after config change?
- [ ] Using development build (not Expo Go)?
- [ ] Network errors stopped?

---

**Most common issue: Backend not running!** Check that first! 🚀

