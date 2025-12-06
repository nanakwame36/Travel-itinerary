# 🔧 Fix: Port Mismatch (8081 vs 8082)

## The Problem

- **Metro bundler** is running on port **8082**
- **QR code** is trying to connect to port **8081**
- **Expo Go** can't find the bundle because it's looking on the wrong port

## ✅ Solution 1: Free Port 8081 and Restart (Recommended)

**Stop everything and restart on the correct port:**

1. **Stop current Metro server** (Ctrl+C in terminal)

2. **Kill any process on port 8081:**
   ```powershell
   # Find what's using port 8081
   netstat -ano | findstr :8081
   
   # Kill the process (replace PID with the number from above)
   taskkill /PID <PID> /F
   ```

3. **Restart Metro:**
   ```bash
   npm start
   ```
   - Should now use port 8082
   - Or explicitly set port: `npx expo start --port 8081`

---

## ✅ Solution 2: Use Tunnel Mode (Easiest)

**Tunnel mode handles ports automatically:**

1. **Stop current server** (Ctrl+C)

2. **Start with tunnel:**
   ```bash
   npm start -- --tunnel
   ```

3. **Scan QR code again** - tunnel mode fixes port issues automatically

---

## ✅ Solution 3: Manually Enter Correct URL

**If you can't restart, enter URL manually:**

1. **In Expo Go app:**
   - Tap "Enter URL manually"
   - Enter: `exp://192.168.4.31:8082` (use your computer's IP and correct port)
   - Tap "Connect"

2. **Or use tunnel URL:**
   - If using tunnel mode, the URL will be different
   - Check terminal for the exact URL

---

## ✅ Solution 4: Set Metro Port Explicitly

**Force Metro to use port 8081:**

1. **Stop current server** (Ctrl+C)

2. **Start with explicit port:**
   ```bash
   npx expo start --port 8081
   ```

3. **Or update package.json script:**
   ```json
   "start": "expo start --offline --port 8081"
   ```

---

## 🔍 Why This Happens

- Port 8081 was already in use (maybe from a previous session)
- Metro automatically picked the next available port (8082)
- QR code was generated before Metro started, so it has the wrong port

---

## 🎯 Quick Fix (Recommended)

**Just use tunnel mode - it handles everything:**

```bash
npm start -- --tunnel
```

Then scan the QR code again. Tunnel mode works even with port conflicts!

