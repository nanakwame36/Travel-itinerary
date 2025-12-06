# 🔧 QR Code Connection Troubleshooting

## Step-by-Step Diagnostic

### Step 1: Check What URL the QR Code Shows

**Look at your terminal where `npm start` is running:**

You should see a line like:
```
Metro waiting on exp://192.168.4.31:8081
```

**What to check:**
- ✅ Does it show `exp://192.168.4.31:8081`? (Your IP - should work)
- ❌ Does it show `exp://localhost:8081`? (Won't work on physical device)
- ❌ Does it show `exp://127.0.0.1:8081`? (Won't work on physical device)

**If it shows localhost, that's the problem!**

---

### Step 2: Force LAN Mode

**The `--offline` flag might be preventing LAN mode. Try this:**

1. **Stop server** (Ctrl+C)

2. **Start with explicit LAN mode:**
   ```bash
   npx expo start --clear --lan
   ```
   (Remove `--offline` flag temporarily)

3. **Check terminal output:**
   - Should see: `Metro waiting on exp://192.168.4.31:8081`
   - QR code should show your IP address

4. **Scan QR code**

---

### Step 3: Manual URL Entry (Bypass QR Code)

**If QR code still doesn't work, enter URL manually:**

1. **In Expo Go app:**
   - Look for "Enter URL manually" or "Connection" button
   - Tap it

2. **Enter the URL:**
   - `exp://192.168.4.31:8081`
   - (Use your computer's IP from terminal)

3. **Tap "Connect"**

**If manual entry works:**
- The issue is with QR code generation
- Use manual entry for now
- QR code should work after restarting with `--lan`

---

### Step 4: Test Network Connection

**Verify your phone can reach your computer:**

1. **On your phone's browser:**
   - Open Chrome or any browser
   - Go to: `http://192.168.4.31:8081`
   - Should see Metro bundler page

2. **If that works:**
   - Network is fine
   - Issue is with Expo Go connection

3. **If that doesn't work:**
   - Check WiFi (must be same network)
   - Check firewall (temporarily disable to test)

---

### Step 5: Check Firewall

**Windows Firewall might be blocking:**

1. **Temporarily disable firewall:**
   - Windows Security → Firewall & network protection
   - Turn off firewall
   - Try scanning QR code

2. **If it works:**
   - Re-enable firewall
   - Add exception for ports 8081, 19000, 3000

---

### Step 6: Try Tunnel Mode Again

**If LAN mode still doesn't work:**

1. **Stop server** (Ctrl+C)

2. **Start with tunnel:**
   ```bash
   npx expo start --clear --tunnel
   ```

3. **Wait for "Tunnel ready"** (may take 30-60 seconds)

4. **Check terminal:**
   - Should show: `exp://xxx.tunnel.exp.direct:80`
   - QR code should have tunnel URL

5. **Scan QR code**

---

## 🎯 Most Common Fix

**The `--offline` flag prevents LAN mode. Try this:**

```bash
# Stop current server (Ctrl+C)
# Then run:
npx expo start --clear --lan
```

**Then check terminal - should show:**
```
Metro waiting on exp://192.168.4.31:8081
```

**If it still shows localhost:**
- Your network might not support LAN mode
- Use tunnel mode instead: `npx expo start --tunnel`

---

## 📋 Quick Checklist

- [ ] What URL does terminal show? (check for localhost vs IP)
- [ ] Are phone and computer on same WiFi?
- [ ] Did you try `--lan` flag (without `--offline`)?
- [ ] Did you try manual URL entry?
- [ ] Can you access `http://192.168.4.31:8081` from phone browser?
- [ ] Is firewall blocking?
- [ ] Did you try tunnel mode?

---

## 💡 What I Changed

I updated your `package.json` to include `--lan` flag by default, so future starts will use LAN mode automatically.

**To test now:**
```bash
npx expo start --clear --lan
```

Then check if QR code shows your IP address!

