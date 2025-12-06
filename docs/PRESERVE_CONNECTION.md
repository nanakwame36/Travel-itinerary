# 💾 Preserve Development Build Connection

## ✅ You're Connected!

Your development build is now connected. Here's how to keep it working and reconnect easily.

---

## 🔒 How to Preserve Connection

### 1. Keep Metro Running

**Don't close the Metro terminal!**
- Keep `npx expo start --tunnel` (or `--lan`) running
- The connection depends on Metro being active

### 2. Use Tunnel Mode (More Stable)

**Tunnel mode is more persistent:**
- Reconnects better after app goes to background
- Works even on different networks
- More stable overall

**Keep using:** `npx expo start --tunnel`

### 3. Keep App in Foreground

**To avoid disconnection:**
- Try to keep the app in foreground
- Avoid pressing home button
- Use app switcher instead of home button

---

## 🔄 Quick Reconnect Script

**I've created a reconnect script for you!**

**File:** `reconnect.ps1`

**To reconnect quickly:**
```powershell
.\reconnect.ps1
```

**This will:**
1. Set the connection URL
2. Restart the app
3. Reconnect automatically

---

## 📋 Daily Workflow

### Morning/Start of Session:

1. **Start Metro:**
   ```bash
   npx expo start --tunnel
   ```
   (Or `npx expo start --lan` if you prefer)

2. **If using tunnel mode:**
   - Wait for "Tunnel ready"
   - Get tunnel URL from terminal
   - Update `reconnect.ps1` with tunnel URL (if different from LAN)

3. **Connect app:**
   - Scan QR code (if it works)
   - OR run `.\reconnect.ps1` (if you have USB connected)

4. **Disconnect USB** once connected

### During Development:

- ✅ Keep Metro running
- ✅ Keep app in foreground (when possible)
- ✅ Code changes hot-reload automatically
- ✅ If connection drops, run `.\reconnect.ps1`

### End of Session:

- ✅ Keep Metro running (or stop it if you're done)
- ✅ App will need to reconnect next time you start Metro

---

## 🔧 If Connection Drops

### Quick Reconnect:

1. **Reconnect USB** (temporarily)
2. **Run:** `.\reconnect.ps1`
3. **Disconnect USB** once connected

### Or Manually:

```powershell
# For LAN mode
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"

# For tunnel mode (replace with actual tunnel URL)
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://xxx.tunnel.exp.direct:80"

# Restart app
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am force-stop com.travelitinerary.planner
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am start -n com.travelitinerary.planner/.MainActivity
```

---

## 💡 Tips to Avoid Disconnection

1. **Use tunnel mode** - More stable, reconnects better
2. **Keep Metro running** - Don't close the terminal
3. **Keep app in foreground** - Avoid home button
4. **Same WiFi network** - If using LAN mode (not needed for tunnel)
5. **Don't restart phone** - Connection will be lost

---

## 🎯 Current Setup

- ✅ **Connection:** Tunnel mode (most stable)
- ✅ **Reconnect script:** `reconnect.ps1` (quick reconnect)
- ✅ **Metro:** Keep running
- ✅ **App:** Connected over network

---

## 📝 Update Reconnect Script for Tunnel

**If you're using tunnel mode and want to update the script:**

1. **Get tunnel URL** from Metro terminal
2. **Edit `reconnect.ps1`:**
   ```powershell
   # Change this line:
   $url = "exp://192.168.4.31:8081"
   
   # To your tunnel URL:
   $url = "exp://xxx.tunnel.exp.direct:80"
   ```

---

## 🎉 You're All Set!

Your connection is preserved as long as:
- Metro keeps running
- You use the reconnect script when needed
- You keep the app in foreground (when possible)

**Happy coding!** 🚀

