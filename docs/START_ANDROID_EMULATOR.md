# Starting Android Emulator

## ⚠️ Error: "No Android connected device found"

This means the Android emulator isn't running yet. You need to start it first!

## 🚀 Solution: Start Android Emulator

### Option 1: From Android Studio (Easiest)

1. **Open Android Studio**

2. **Click "Device Manager"** (phone icon in toolbar)
   - Or: Tools > Device Manager

3. **Find your AVD** (Android Virtual Device)
   - If you don't have one, click "Create Device"
   - Choose a device (e.g., Pixel 5)
   - Choose system image (e.g., Android 13)
   - Finish

4. **Click the "Play" button** (▶️) next to your AVD
   - Or right-click AVD > "Launch"

5. **Wait for emulator to boot**
   - First time takes 1-2 minutes
   - You'll see Android home screen

6. **Now run your app:**
   ```bash
   npm start
   # Then press 'a' for Android
   ```

### Option 2: From Command Line

1. **Find your emulator:**
   ```bash
   # Windows PowerShell
   $env:ANDROID_HOME\emulator\emulator.exe -list-avds
   ```

2. **Start emulator:**
   ```bash
   $env:ANDROID_HOME\emulator\emulator.exe -avd YOUR_AVD_NAME
   ```

   Replace `YOUR_AVD_NAME` with the name from step 1.

3. **Wait for emulator to boot**

4. **Run your app:**
   ```bash
   npm start
   # Press 'a'
   ```

### Option 3: Quick Start Script

Create a file `start-android-emulator.ps1`:

```powershell
# Get AVD name
$avds = & "$env:ANDROID_HOME\emulator\emulator.exe" -list-avds
if ($avds) {
    $firstAvd = $avds[0]
    Write-Host "Starting: $firstAvd" -ForegroundColor Green
    & "$env:ANDROID_HOME\emulator\emulator.exe" -avd $firstAvd
} else {
    Write-Host "No AVD found. Create one in Android Studio first!" -ForegroundColor Red
}
```

Run it:
```powershell
.\start-android-emulator.ps1
```

## ✅ Verification

**Check if emulator is running:**

1. **Look for emulator window** - you should see Android screen
2. **Check in terminal:**
   ```bash
   adb devices
   ```
   Should show your emulator listed

3. **In Expo:**
   ```bash
   npm start
   # Press 'a'
   ```
   Should connect to emulator

## 🆘 Troubleshooting

### "No AVD found"
- **Create one in Android Studio:**
  1. Open Android Studio
  2. Device Manager > Create Device
  3. Choose device and system image
  4. Finish

### "Emulator won't start"
- **Check Android Studio is installed**
- **Check HAXM/Virtualization is enabled:**
  - BIOS settings
  - Enable Virtualization Technology (VT-x)
- **Try restarting Android Studio**

### "ADB not found"
- **Install Android SDK Platform Tools:**
  - Android Studio > SDK Manager
  - SDK Tools tab
  - Check "Android SDK Platform-Tools"
  - Apply

### "Emulator is slow"
- **Allocate more RAM:**
  - Edit AVD > Show Advanced Settings
  - Increase RAM (e.g., 2048 MB)
- **Enable hardware acceleration:**
  - Check BIOS virtualization settings

## 🎯 Quick Checklist

- [ ] Android Studio installed
- [ ] AVD created in Device Manager
- [ ] Emulator started (you see Android screen)
- [ ] `adb devices` shows emulator
- [ ] Run `npm start` then press 'a'

## 💡 Pro Tip

**Keep emulator running** - you don't need to restart it every time. Just:
1. Start emulator once
2. Keep it running
3. Run `npm start` whenever you want to test
4. Press 'a' to reload on Android

---

**Start the emulator in Android Studio first, then run your app!** 🚀

