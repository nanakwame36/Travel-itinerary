# 📱 Install Minimal ADB Tools (Quick Guide)

## Step 1: Download Platform Tools

1. **Go to:** https://developer.android.com/tools/releases/platform-tools
2. **Download:** "SDK Platform-Tools for Windows" (ZIP file)
3. **Save** the ZIP file (e.g., to your Downloads folder)

---

## Step 2: Extract ADB

1. **Extract the ZIP** to a simple location:
   - Example: `C:\platform-tools`
   - Or: `C:\Users\16466\platform-tools`

2. **Inside the extracted folder**, you should see:
   - `adb.exe`
   - `AdbWinApi.dll`
   - `AdbWinUsbApi.dll`
   - Other files

---

## Step 3: Test ADB (No PATH Setup Needed)

**You can use ADB directly without adding to PATH:**

### From PowerShell in your project folder:

```powershell
# Test if ADB works (use full path)
C:\platform-tools\adb.exe devices
```

**Or if you extracted to a different location:**
```powershell
C:\Users\16466\platform-tools\adb.exe devices
```

**Should show:**
```
List of devices attached
XXXXXXXX    device
```

---

## Step 4: Connect Your Phone

1. **Connect phone via USB**
2. **Enable USB debugging:**
   - Settings → About phone → Tap "Build number" 7 times
   - Settings → Developer options → Enable "USB debugging"
3. **Allow USB debugging** when phone prompts

---

## Step 5: Verify Connection

```powershell
C:\platform-tools\adb.exe devices
```

**Should show your device listed.**

---

## Step 6: Set Development Server URL

### First, start Metro with LAN mode:

```bash
npx expo start --lan
```

**Check terminal shows:** `exp://192.168.4.31:8081` (your IP)

### Then set the URL via ADB:

```powershell
C:\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

**Replace `C:\platform-tools` with your actual path if different!**

---

## Step 7: Restart the App

```powershell
# Force stop the app
C:\platform-tools\adb.exe shell am force-stop com.travelitinerary.planner

# Start the app
C:\platform-tools\adb.exe shell am start -n com.travelitinerary.planner/.MainActivity
```

**Or just manually open the app on your phone.**

---

## Quick Reference Commands

```powershell
# Check devices
C:\platform-tools\adb.exe devices

# Set dev server URL (replace with your IP)
C:\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"

# Restart app
C:\platform-tools\adb.exe shell am force-stop com.travelitinerary.planner
C:\platform-tools\adb.exe shell am start -n com.travelitinerary.planner/.MainActivity

# Clear app data (if needed)
C:\platform-tools\adb.exe shell pm clear com.travelitinerary.planner
```

---

## Optional: Add to PATH (Easier Commands)

**If you want to use `adb` without full path:**

1. **Search "Environment Variables"** in Windows
2. **Edit "Path"** variable
3. **Add:** `C:\platform-tools` (or your extraction path)
4. **Restart PowerShell**

**Then you can just use:**
```powershell
adb devices
adb shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

---

## Troubleshooting

### "adb.exe not found"
- Check the extraction path
- Use full path: `C:\platform-tools\adb.exe`

### "no devices/emulators found"
- Check USB debugging is enabled
- Check USB cable is connected
- Try different USB port
- Check phone shows "Allow USB debugging" prompt

### "device unauthorized"
- Check phone screen for "Allow USB debugging" prompt
- Tap "Allow" or "Always allow"

---

## Next Steps

Once ADB is working:

1. **Start Metro:** `npx expo start --lan`
2. **Set URL:** `C:\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"`
3. **Open app** on your phone
4. **Should connect!** 🎉

