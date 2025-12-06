# 🔧 Fix: QR Code Scan Still Fails

## Troubleshooting Steps

### Step 1: Check What URL the QR Code Shows

**Look at your terminal where `npm start` is running:**

- Does it show `exp://localhost:8081`? ❌ (won't work on physical device)
- Does it show `exp://192.168.4.31:8081`? ✅ (should work on same WiFi)
- Does it show `exp://xxx.tunnel.exp.direct:80`? ✅ (tunnel mode, should work)

**If it shows localhost, that's the problem!**

---

### Step 2: Force LAN Mode Explicitly

**Make sure Metro uses your IP address:**

1. **Stop server** (Ctrl+C)

2. **Clear cache and start with LAN:**
   ```bash
   npx expo start --clear --lan
   ```

3. **Check terminal output:**
   - Should see: `Metro waiting on exp://192.168.4.31:8081`
   - QR code should show your IP, not localhost

4. **Scan QR code again**

---

### Step 3: Check WiFi Connection

**Make sure both devices are on the same network:**

1. **On your computer:**
   ```powershell
   ipconfig | findstr IPv4
   ```
   - Note your IP (should be `192.168.4.31`)

2. **On your phone:**
   - Settings → WiFi → Check network name
   - Must match your computer's WiFi network

3. **If different networks:**
   - Connect both to same WiFi
   - OR use tunnel mode: `npm start -- --tunnel`

---

### Step 4: Try Manual URL Entry

**Bypass QR code completely:**

1. **In Expo Go app:**
   - Tap "Enter URL manually" or "Connection"
   - Enter: `exp://192.168.4.31:8081`
   - Tap "Connect"

2. **If that works:**
   - The issue is with QR code generation
   - Use manual entry for now

---

### Step 5: Check Firewall

**Windows Firewall might be blocking:**

1. **Temporarily disable firewall** to test:
   - Windows Security → Firewall & network protection
   - Turn off firewall temporarily
   - Try scanning QR code

2. **If it works:**
   - Re-enable firewall
   - Add exception for ports 8081, 19000, 3000

---

### Step 6: Try Different Connection Method

**Use USB connection instead:**

1. **Connect phone via USB**
2. **Enable USB debugging** on phone
3. **Run:**
   ```bash
   npm start -- --android
   ```
4. **Should automatically connect via USB**

---

### Step 7: Check Metro Bundler is Actually Running

**Verify Metro is accessible:**

1. **On your computer, open browser:**
   - Go to: `http://localhost:8081`
   - Should see Metro bundler page

2. **If that works:**
   - Metro is running
   - Issue is with phone connection

3. **If that doesn't work:**
   - Metro isn't running properly
   - Restart: `npm start -- --clear`

---

## 🎯 Most Likely Issues

1. **QR code still shows localhost** → Use `--lan` flag
2. **Different WiFi networks** → Use `--tunnel` flag
3. **Firewall blocking** → Disable temporarily or add exception
4. **Wrong port** → Check terminal for actual port (8081 or 8082)

---

## 💡 Quick Test

**Try this exact sequence:**

```bash
# Stop everything
# Then run:
npx expo start --clear --lan --port 8081
```

**Then:**
1. Check terminal - should show `exp://192.168.4.31:8081`
2. Make sure phone and computer on same WiFi
3. Scan QR code OR enter URL manually: `exp://192.168.4.31:8081`

---

## Still Not Working?

**Check these:**

- [ ] What URL does the QR code show? (check terminal)
- [ ] Are phone and computer on same WiFi?
- [ ] Can you access `http://192.168.4.31:8081` from phone's browser?
- [ ] Is firewall blocking?
- [ ] Did you try manual URL entry?

