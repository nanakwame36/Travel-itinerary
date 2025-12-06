# 🔧 Troubleshoot: App Not Connecting

## If App Still Won't Connect

### Check 1: Is Metro Running?

**Look at your Metro terminal:**
- Is it still running?
- Does it show `Metro waiting on exp://192.168.4.31:8081`?
- OR does it show `localhost`? (won't work)

**If Metro stopped or shows localhost:**
1. Stop Metro (Ctrl+C)
2. Restart: `npx expo start --lan --clear`
3. Make sure it shows your IP (not localhost)

---

### Check 2: Test Network Connection

**On your phone's browser:**
1. Go to: `http://192.168.4.31:8081`
2. Do you see Metro bundler page?

**If NO:**
- Network/firewall issue
- Try tunnel mode instead

**If YES:**
- Network is fine
- Issue is with app connection

---

### Check 3: Try Tunnel Mode

**Tunnel mode is more reliable:**

1. **Stop Metro** (Ctrl+C)

2. **Start with tunnel:**
   ```bash
   npx expo start --tunnel
   ```

3. **Wait for "Tunnel ready"** (~30-60 seconds)

4. **Get tunnel URL** from terminal (like `exp://xxx.tunnel.exp.direct:80`)

5. **Set tunnel URL via ADB:**
   ```powershell
   C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://xxx.tunnel.exp.direct:80"
   ```

6. **Restart app:**
   ```powershell
   C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am start -n com.travelitinerary.planner/.MainActivity
   ```

---

### Check 4: Check Firewall

**Windows Firewall might be blocking:**

1. **Temporarily disable firewall** to test
2. **Try connecting again**
3. **If it works**, re-enable firewall and add exception for port 8081

---

### Check 5: Verify Device IP

**Make sure you're using the correct IP:**

```powershell
ipconfig | findstr IPv4
```

**Should show:** `192.168.4.31` (or your actual IP)

**If different, use that IP in the URL instead.**

---

### Check 6: Check Metro Logs

**Look at Metro terminal for:**
- Any error messages?
- Connection attempts?
- "Unable to connect" errors?

---

## 🎯 Recommended: Try Tunnel Mode

**Tunnel mode is most reliable and bypasses network issues:**

1. Stop Metro
2. `npx expo start --tunnel`
3. Wait for tunnel ready
4. Set tunnel URL via ADB
5. Restart app

**This usually fixes connection issues!**

---

## Quick Diagnostic Questions

- [ ] Is Metro still running?
- [ ] What does Metro terminal show? (IP or localhost?)
- [ ] Can you access `http://192.168.4.31:8081` from phone browser?
- [ ] Any errors in Metro terminal?
- [ ] Did you try tunnel mode?

