# 🔌 Connect Development Build Using ADB

## Your ADB Path

**ADB is located at:**
```
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe
```

---

## Step 1: Connect Phone via USB

1. **Connect phone to computer** via USB cable
2. **Enable USB debugging:**
   - Settings → About phone → Tap "Build number" 7 times
   - Settings → Developer options → Enable "USB debugging"
3. **Allow USB debugging** when phone prompts (tap "Allow" or "Always allow")

---

## Step 2: Verify ADB Connection

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe devices
```

**Should show:**
```
List of devices attached
XXXXXXXX    device
```

**If it shows "unauthorized":**
- Check your phone screen
- Tap "Allow USB debugging"
- Check "Always allow from this computer" if you want

---

## Step 3: Start Metro with LAN Mode

**In a separate terminal (keep ADB terminal open):**

```bash
npx expo start --lan
```

**Wait for it to show:**
```
Metro waiting on exp://192.168.4.31:8081
```

**Note the IP address** (replace `192.168.4.31` with your actual IP if different)

---

## Step 4: Set Development Server URL via ADB

**In PowerShell (use the IP from Step 3):**

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

**Replace `192.168.4.31` with your actual IP from Metro terminal!**

---

## Step 5: Restart the App

**Option A: Via ADB (automatic):**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell am force-stop com.travelitinerary.planner
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell am start -n com.travelitinerary.planner/.MainActivity
```

**Option B: Manually**
- Just open the development build app on your phone
- It should now connect to your dev server!

---

## Quick Reference Commands

**Check devices:**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe devices
```

**Set dev server URL (replace IP):**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

**Restart app:**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell am force-stop com.travelitinerary.planner
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell am start -n com.travelitinerary.planner/.MainActivity
```

**Clear app data (if needed):**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe shell pm clear com.travelitinerary.planner
```

---

## Optional: Create Shortcut (Easier Commands)

**Create a PowerShell alias for easier use:**

```powershell
# Add to your PowerShell profile (run once)
Add-Content $PROFILE "`nfunction adb { & 'C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe' `$args }"
```

**Then reload:**
```powershell
. $PROFILE
```

**Now you can just use:**
```powershell
adb devices
adb shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

---

## Troubleshooting

### "no devices/emulators found"
- Check USB cable is connected
- Check USB debugging is enabled
- Try different USB port
- Check phone shows "Allow USB debugging" prompt

### "device unauthorized"
- Check phone screen for prompt
- Tap "Allow" or "Always allow"
- Unplug and replug USB cable

### "command not found"
- Check the path is correct
- Use full path: `C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe`

---

## Next Steps

Once connected:
1. ✅ Metro running with `--lan`
2. ✅ ADB can see your device
3. ✅ URL set via ADB
4. ✅ App should connect to dev server!

🎉 Your development build should now be connected!

