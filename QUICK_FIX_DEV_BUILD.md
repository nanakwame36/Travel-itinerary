# 🚀 Quick Fix: Development Build "Cannot Connect to Localhost"

## The Problem
- **Development build APK** is trying to connect to `localhost`
- **Physical device** can't access `localhost` (that's the phone itself, not your computer)
- Even on same WiFi, it fails because it's looking for localhost

## ✅ Solution: Start Metro with LAN Mode + Manual URL Entry

### Step 1: Stop Current Server
Press `Ctrl+C` in terminal where Metro is running

### Step 2: Start Metro with LAN Mode
```bash
npx expo start --lan
```
**Important:** Don't use `--offline` flag - it prevents LAN mode!

### Step 3: Check Terminal Output
You should see:
```
Metro waiting on exp://192.168.4.31:8081
```
✅ Should show your IP (`192.168.4.31`), not `localhost`

### Step 4: In Development Build App
1. **Open the development build app** on your phone (not Expo Go)
2. **Shake your device** OR tap the menu button (three dots)
3. **Look for "Enter URL" or "Connection" option**
4. **Enter this URL:**
   ```
   exp://192.168.4.31:8081
   ```
   (Use the IP shown in your terminal)
5. **Tap "Connect"**

---

## ✅ Alternative: Use Tunnel Mode (Most Reliable)

If LAN mode doesn't work:

### Step 1: Stop Server (Ctrl+C)

### Step 2: Start with Tunnel
```bash
npx expo start --tunnel
```

### Step 3: Wait for "Tunnel ready" (~30-60 seconds)

### Step 4: In Development Build App
- **Scan the NEW QR code** (will have tunnel URL like `exp://xxx.tunnel.exp.direct:80`)
- OR manually enter the tunnel URL from terminal

---

## 🔍 Why This Happens

- **Development builds** remember the last connection URL
- If it was built/tested with `localhost`, it tries to use that
- **Physical devices** can't access `localhost` (that's the phone itself)
- **Solution:** Use your computer's IP address (`192.168.4.31`)

---

## 📋 Quick Checklist

- [ ] Metro started with `--lan` (without `--offline`)?
- [ ] Terminal shows `exp://192.168.4.31:8081` (your IP)?
- [ ] Phone and computer on same WiFi?
- [ ] Tried manual URL entry in dev build app?
- [ ] Tried tunnel mode?

---

## 💡 Key Point

**Development builds need your computer's IP, not localhost!**

- ❌ `localhost` or `127.0.0.1` = won't work on physical device
- ✅ `192.168.4.31` (your computer's IP) = should work on same WiFi
- ✅ Tunnel URL = works from anywhere

