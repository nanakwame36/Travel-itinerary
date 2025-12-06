# 🔧 Fix: Works on Emulator but Broken on Physical Device

## Common Issues & Solutions

### Issue 1: App Crashes on Launch

**Symptoms:**
- App opens then immediately closes
- Black screen then crash
- "App has stopped" message

**Solutions:**

1. **Check Android version:**
   - Minimum: Android 6.0 (API 23)
   - Check: Settings → About phone → Android version

2. **Clear app data and reinstall:**
   ```bash
   # Uninstall completely
   # Then reinstall the APK
   ```

3. **Check permissions:**
   - Settings → Apps → Your App → Permissions
   - Grant all required permissions

4. **Check device storage:**
   - Make sure you have enough space (at least 100MB free)

---

### Issue 2: Can't Connect to Dev Server

**Symptoms:**
- App opens but shows "Unable to connect"
- Blank screen
- "Connection refused" error

**Solutions:**

1. **Check WiFi network:**
   - Computer and phone must be on **same WiFi network**
   - Your computer IP: `192.168.4.31`

2. **Use tunnel mode:**
   ```bash
   npm start -- --tunnel
   ```
   - Works even on different networks
   - Scan QR code again

3. **Check Windows Firewall:**
   - Temporarily disable to test
   - If works, add exception for ports 19000, 8081, 3000

4. **Manual URL entry:**
   - In development build app, enter URL manually:
   - `exp://192.168.4.31:8081` (use your computer's IP)

---

### Issue 3: Network/API Errors

**Symptoms:**
- App loads but shows network errors
- Can't fetch data
- "Failed to fetch" errors

**Solutions:**

1. **Check backend is running:**
   ```bash
   # In backend directory
   npm start
   ```
   - Should see: `🚀 Server running on http://0.0.0.0:3000`

2. **Update API config for physical device:**
   - Physical devices need your computer's IP, not `10.0.2.2`
   - Set environment variable:
   ```bash
   # In .env file
   EXPO_PUBLIC_API_BASE_URL=http://192.168.4.31:3000/api
   ```

3. **Restart dev server after config change:**
   ```bash
   npm start -- --clear
   ```

---

### Issue 4: Build Architecture Mismatch

**Symptoms:**
- App installs but won't run
- "App not compatible" error

**Solutions:**

1. **Rebuild for device (not emulator):**
   - Make sure you built with: `npm run build:dev:android`
   - Not the simulator build

2. **Check build logs:**
   - Go to https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds
   - Verify build completed successfully

---

### Issue 5: Permissions Not Granted

**Symptoms:**
- App crashes when accessing location/camera
- Permission denied errors

**Solutions:**

1. **Grant permissions manually:**
   - Settings → Apps → Your App → Permissions
   - Enable: Location, Camera, Storage (if needed)

2. **Check app.json for permissions:**
   - Make sure required permissions are declared

---

## 🔍 Diagnostic Steps

**To help diagnose, check:**

1. **What exactly happens?**
   - [ ] App crashes immediately?
   - [ ] App opens but can't connect?
   - [ ] App loads but shows errors?
   - [ ] App works but features don't work?

2. **Check device logs:**
   ```bash
   # Connect device via USB
   adb logcat | grep -i "error\|exception\|crash"
   ```

3. **Check Metro bundler terminal:**
   - Look for error messages
   - Check if requests are coming through

---

## 🎯 Quick Fix Checklist

- [ ] Computer and phone on same WiFi?
- [ ] Backend server running?
- [ ] Dev server running (`npm start`)?
- [ ] Using development build app (not Expo Go)?
- [ ] Tried tunnel mode: `npm start -- --tunnel`?
- [ ] Checked Android version compatibility?
- [ ] Granted all permissions?
- [ ] Cleared app data and reinstalled?

---

## 💡 Most Common Fix

**90% of the time, it's a network issue:**

1. **Use tunnel mode:**
   ```bash
   npm start -- --tunnel
   ```

2. **Or ensure same WiFi + update API URL:**
   - Set `EXPO_PUBLIC_API_BASE_URL=http://192.168.4.31:3000/api` in `.env`
   - Restart: `npm start -- --clear`

