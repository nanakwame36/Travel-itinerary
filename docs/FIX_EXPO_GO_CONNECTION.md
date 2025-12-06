# 🔧 Fix "Can't Be Reached" Error in Expo Go

## Quick Fix: Use Tunnel Mode ✅

**This works even if you're on different networks!**

1. **Stop your current dev server** (Ctrl+C in terminal)

2. **Start with tunnel mode:**
   ```bash
   npm start -- --tunnel
   ```

3. **Wait for tunnel to connect** (you'll see "Tunnel ready")

4. **Scan the QR code again** with Expo Go

5. **It should work now!** 🎉

---

## Alternative Solutions

### Solution 1: Check WiFi Network

**Make sure both devices are on the same WiFi:**

1. **On your computer:**
   - Check WiFi network name
   - Your IP: `192.168.4.31`

2. **On your Android device:**
   - Go to **Settings** > **WiFi**
   - Check you're on the **same network** as your computer

3. **If different networks:**
   - Connect both to the same WiFi
   - OR use tunnel mode (see Quick Fix above)

### Solution 2: Check Windows Firewall

**Windows Firewall might be blocking the connection:**

1. **Temporarily disable firewall to test:**
   - Go to **Windows Security** > **Firewall & network protection**
   - Turn off firewall temporarily
   - Try scanning QR code again

2. **If it works, re-enable firewall and add exception:**
   ```powershell
   # Run as Administrator
   New-NetFirewallRule -DisplayName "Expo Dev Server" -Direction Inbound -LocalPort 19000 -Protocol TCP -Action Allow
   New-NetFirewallRule -DisplayName "Expo Dev Server" -Direction Inbound -LocalPort 8081 -Protocol TCP -Action Allow
   ```

### Solution 3: Manual URL Entry

**If QR code doesn't work, enter URL manually:**

1. **In Expo Go app:**
   - Tap **"Enter URL manually"** (or similar option)
   - Enter: `exp://192.168.4.31:8081` (use your computer's IP)
   - Tap **"Connect"**

2. **If that doesn't work, try:**
   - `exp://192.168.4.31:19000`
   - Or check terminal for the exact URL

### Solution 4: Check Dev Server is Running

**Make sure the dev server is actually running:**

1. **Check terminal:**
   - Should see: `Metro waiting on exp://...`
   - Should see QR code displayed

2. **If not running:**
   ```bash
   npm start
   ```

3. **Check it's accessible:**
   - Open browser on your computer
   - Go to: `http://localhost:8081`
   - Should see Metro bundler page

---

## 🎯 Recommended: Use Tunnel Mode

**Tunnel mode is the easiest solution:**
- ✅ Works even on different networks
- ✅ No firewall configuration needed
- ✅ Works through VPNs
- ✅ Just add `--tunnel` flag

**Command:**
```bash
npm start -- --tunnel
```

---

## Still Not Working?

1. **Try restarting everything:**
   - Close Expo Go app
   - Stop dev server (Ctrl+C)
   - Start again: `npm start -- --tunnel`
   - Open Expo Go and scan QR code

2. **Check your phone's internet:**
   - Make sure WiFi is connected
   - Try opening a website in browser

3. **Check computer's internet:**
   - Make sure computer is connected to WiFi
   - Try pinging your phone's IP

4. **Try USB connection:**
   - Connect phone via USB
   - Enable USB debugging
   - Use: `npm start -- --android`

