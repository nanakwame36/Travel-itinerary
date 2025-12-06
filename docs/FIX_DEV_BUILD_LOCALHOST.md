# 🔧 Fix: Development Build "Cannot Connect to Localhost"

## The Problem

- **Development build APK** is trying to connect to `localhost`
- **Physical device** can't access `localhost` (that's the phone itself, not your computer)
- **Same WiFi network** but still fails

## ✅ Solution 1: Start Metro with LAN Mode

**The development build needs your computer's IP address:**

1. **Stop current Metro server** (Ctrl+C)

2. **Start with LAN mode:**
   ```bash
   npx expo start --lan
   ```
   (Don't use `--offline` flag - it prevents LAN mode)

3. **Check terminal output:**
   - Should show: `Metro waiting on exp://192.168.4.31:8081`
   - QR code should show your IP address

4. **In development build app:**
   - Open the app you installed
   - It should automatically detect the dev server
   - OR scan the QR code
   - OR manually enter: `exp://192.168.4.31:8081`

---

## ✅ Solution 2: Use Tunnel Mode (Most Reliable)

**Tunnel mode works even if LAN doesn't:**

1. **Stop current server** (Ctrl+C)

2. **Start with tunnel:**
   ```bash
   npx expo start --tunnel
   ```

3. **Wait for "Tunnel ready"** (~30-60 seconds)

4. **In development build app:**
   - Scan the NEW QR code (will have tunnel URL)
   - OR manually enter the tunnel URL from terminal

5. **Should connect!** 🎉

---

## ✅ Solution 3: Manual Connection in Dev Build App

**Enter URL manually in the development build:**

1. **Open the development build app** on your phone
   - (Not Expo Go - the app you installed from APK)

2. **Look for connection options:**
   - Tap "Enter URL" or "Connection" or "Connect to dev server"
   - May be in a menu (three dots or hamburger icon)

3. **Enter your computer's IP:**
   - `exp://192.168.4.31:8081`
   - (Use the IP shown in your terminal)

4. **Tap "Connect"**

---

## ✅ Solution 4: Check Development Build Connection Settings

**Some development builds have connection settings:**

1. **Open development build app**
2. **Shake device** (or press menu button)
3. **Look for "Connection" or "Dev Server" settings**
4. **Enter:** `192.168.4.31:8081`
5. **Save and reconnect**

---

## 🔍 Why This Happens

- **Development builds** remember the last connection URL
- If it was built/tested with `localhost`, it tries to use that
- **Physical devices** can't access `localhost` (that's the phone itself)
- **Solution:** Use your computer's IP address (`192.168.4.31`)

---

## 🎯 Recommended Steps

1. **Start Metro with LAN:**
   ```bash
   npx expo start --lan
   ```

2. **Check terminal shows your IP:**
   - Should see: `exp://192.168.4.31:8081`

3. **In development build app:**
   - Shake device or open menu
   - Enter URL manually: `exp://192.168.4.31:8081`
   - OR scan QR code if it shows your IP

4. **If still doesn't work:**
   - Use tunnel mode: `npx expo start --tunnel`
   - Scan the tunnel QR code

---

## 📋 Checklist

- [ ] Metro started with `--lan` flag?
- [ ] Terminal shows `exp://192.168.4.31:8081` (your IP)?
- [ ] Phone and computer on same WiFi?
- [ ] Tried manual URL entry in dev build app?
- [ ] Tried tunnel mode?
- [ ] Checked firewall isn't blocking?

---

## 💡 Key Point

**Development builds need your computer's IP, not localhost!**

- ❌ `localhost` or `127.0.0.1` = won't work on physical device
- ✅ `192.168.4.31` (your computer's IP) = should work on same WiFi
- ✅ Tunnel URL = works from anywhere

