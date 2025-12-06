# 🔧 Fix: App Opened But Didn't Connect

## The Problem

- **App opened successfully** ✅
- **But didn't connect to dev server** ❌
- **Shows app interface but no connection**

## Possible Causes

1. **Metro not accessible from device** (firewall/network)
2. **Wrong IP address** (Metro showing localhost instead of IP)
3. **URL not received by app** (broadcast didn't work)
4. **Metro not running on LAN mode** (still using localhost)

---

## ✅ Solution 1: Verify Metro is on LAN Mode

**Check your Metro terminal - does it show:**
- ❌ `Metro waiting on http://localhost:8081` (wrong - won't work)
- ✅ `Metro waiting on exp://192.168.4.31:8081` (correct - should work)

**If it shows localhost:**
1. **Stop Metro** (Ctrl+C)
2. **Restart with explicit LAN:**
   ```bash
   npx expo start --lan --clear
   ```
3. **Check it shows your IP** (not localhost)

---

## ✅ Solution 2: Test Network Connection

**Verify your phone can reach Metro:**

1. **On your phone's browser**, go to:
   ```
   http://192.168.4.31:8081
   ```
   (Replace with your actual IP if different)

2. **If you see Metro bundler page:**
   - ✅ Network is fine
   - Issue is with app connection

3. **If you don't see it:**
   - ❌ Network/firewall issue
   - Try tunnel mode instead

---

## ✅ Solution 3: Use Tunnel Mode (Most Reliable)

**Tunnel mode works even if LAN doesn't:**

1. **Stop Metro** (Ctrl+C)

2. **Start with tunnel:**
   ```bash
   npx expo start --tunnel
   ```

3. **Wait for "Tunnel ready"** (~30-60 seconds)

4. **Get tunnel URL** from terminal (like `exp://xxx.tunnel.exp.direct:80`)

5. **Set URL via ADB:**
   ```powershell
   C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://xxx.tunnel.exp.direct:80"
   ```

6. **Restart app:**
   ```powershell
   C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am force-stop com.travelitinerary.planner
   C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am start -n com.travelitinerary.planner/.MainActivity
   ```

---

## ✅ Solution 4: Check Firewall

**Windows Firewall might be blocking:**

1. **Temporarily disable firewall** to test:
   - Windows Security → Firewall & network protection
   - Turn off firewall temporarily
   - Try connecting again

2. **If it works:**
   - Re-enable firewall
   - Add exception for ports 8081, 19000, 3000

---

## ✅ Solution 5: Clear App Data and Retry

**Sometimes cached connection data causes issues:**

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell pm clear com.travelitinerary.planner
```

**Then:**
1. Start Metro: `npx expo start --lan`
2. Set URL again via ADB
3. Open app fresh

---

## 🎯 Recommended: Try Tunnel Mode First

**Tunnel mode is most reliable:**

1. **Stop Metro** (Ctrl+C)
2. **Start tunnel:** `npx expo start --tunnel`
3. **Wait for tunnel ready**
4. **Set tunnel URL via ADB**
5. **Restart app**

**This bypasses all network/firewall issues!**

---

## Quick Diagnostic

**Run these to check:**

1. **Check your actual IP:**
   ```powershell
   ipconfig | findstr IPv4
   ```

2. **Test Metro from phone browser:**
   ```
   http://YOUR_IP:8081
   ```

3. **Check Metro terminal:**
   - Does it show your IP or localhost?
   - Any connection attempts logged?

---

## What to Check Now

- [ ] What does Metro terminal show? (IP or localhost?)
- [ ] Can you access `http://YOUR_IP:8081` from phone browser?
- [ ] Any errors in Metro terminal?
- [ ] Did you try tunnel mode?

