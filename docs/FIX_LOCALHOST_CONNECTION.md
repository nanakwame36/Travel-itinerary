# 🔧 Fix: "Failed to Connect to Localhost" on Physical Device

## The Problem

- **QR code** is pointing to `localhost` or `127.0.0.1`
- **Emulator works** because it can access localhost via `10.0.2.2`
- **Physical device fails** because `localhost` on your phone means the phone itself, not your computer

## ✅ Solution 1: Use Tunnel Mode (Easiest) 🎯

**Tunnel mode creates a public URL that works from anywhere:**

1. **Stop current server** (Ctrl+C)

2. **Start with tunnel:**
   ```bash
   npm start -- --tunnel
   ```

3. **Wait for "Tunnel ready"** (~10-30 seconds)

4. **Scan the NEW QR code** - it will have a tunnel URL (exp://xxx.tunnel.exp.direct:80)

5. **Should work now!** 🎉

---

## ✅ Solution 2: Use LAN Mode (Same WiFi Required)

**Make Metro use your computer's IP instead of localhost:**

1. **Stop current server** (Ctrl+C)

2. **Start with LAN mode:**
   ```bash
   npx expo start --lan
   ```

3. **QR code will now show:** `exp://192.168.4.31:8081` (your computer's IP)

4. **Scan QR code** - should work if phone and computer are on same WiFi

---

## ✅ Solution 3: Manual URL Entry

**Enter the URL manually with your computer's IP:**

1. **In Expo Go app:**
   - Tap "Enter URL manually" or "Connection" option
   - Enter: `exp://192.168.4.31:8081`
   - Tap "Connect"

2. **If that doesn't work, try:**
   - `exp://192.168.4.31:8082` (if Metro is on 8082)
   - Check terminal for the exact port

---

## ✅ Solution 4: Update Start Script

**Make LAN mode the default:**

Update `package.json`:
```json
"start": "expo start --offline --lan"
```

Then just run:
```bash
npm start
```

---

## 🔍 Why This Happens

- **Emulator:** Can access `localhost` via special IP `10.0.2.2`
- **Physical device:** `localhost` means the phone itself, not your computer
- **Solution:** Use your computer's actual IP address (`192.168.4.31`) or tunnel

---

## 🎯 Recommended: Use Tunnel Mode

**Tunnel mode is the easiest:**
- ✅ Works even on different WiFi networks
- ✅ No IP address configuration needed
- ✅ Works through firewalls
- ✅ Just add `--tunnel` flag

**Command:**
```bash
npm start -- --tunnel
```

---

## 📋 Quick Checklist

- [ ] Computer and phone on same WiFi? (for LAN mode)
- [ ] Using tunnel mode? (`--tunnel` flag)
- [ ] QR code shows IP address, not localhost?
- [ ] Backend server running on port 3000?
- [ ] Metro bundler running?

