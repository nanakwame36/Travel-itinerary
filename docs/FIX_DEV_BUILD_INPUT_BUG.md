# 🔧 Fix: Development Build Input Bug (First Character Stuck)

## The Problem

- **QR scan doesn't work**
- **Input field is buggy** - first character gets stuck
- **Can't type URL manually**

## ✅ Solution 1: USB Auto-Connection (Easiest)

**Connect via USB - Metro will auto-connect:**

### Step 1: Connect Phone via USB

1. **Enable USB Debugging:**
   - Settings → About phone → Tap "Build number" 7 times
   - Settings → Developer options → Enable "USB debugging"
   - Connect phone to computer via USB

2. **Allow USB debugging** when phone prompts

### Step 2: Start Metro with Android Flag

```bash
npx expo start --android
```

**This will:**
- Automatically detect your connected device
- Push the bundle directly via USB
- Bypass the connection screen entirely

**No QR code or URL entry needed!**

---

## ✅ Solution 2: Install Minimal ADB Tools

**Quick ADB install (no full Android Studio needed):**

### Step 1: Download Platform Tools

1. **Download:** https://developer.android.com/tools/releases/platform-tools
2. **Extract** to `C:\platform-tools` (or any folder)

### Step 2: Use ADB Directly (No PATH needed)

**Instead of adding to PATH, use full path:**

```powershell
# From the extracted folder
.\adb.exe devices
```

**Or from project root:**
```powershell
C:\platform-tools\adb.exe devices
```

### Step 3: Set Connection URL

```powershell
C:\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

**Then restart app:**
```powershell
C:\platform-tools\adb.exe shell am force-stop com.travelitinerary.planner
C:\platform-tools\adb.exe shell am start -n com.travelitinerary.planner/.MainActivity
```

---

## ✅ Solution 3: Clear App Data and Retry

**Sometimes cached connection data causes issues:**

### If you have ADB (even minimal install):

```powershell
C:\platform-tools\adb.exe shell pm clear com.travelitinerary.planner
```

**Then:**
1. Start Metro: `npx expo start --lan`
2. Open app fresh - might show connection options

---

## ✅ Solution 4: Rebuild with Dev Client Config

**Set default connection in build:**

### Update `app.json`:

```json
{
  "expo": {
    "extra": {
      "eas": {
        "projectId": "1198e309-1b1d-440b-a9e6-4284cc820b67"
      },
      "devClient": {
        "devServerUrl": "exp://192.168.4.31:8081"
      }
    }
  }
}
```

**Then rebuild:**
```bash
eas build --profile development --platform android
```

---

## 🎯 Recommended: Try USB Connection First

**This is the easiest and doesn't require ADB:**

1. **Connect phone via USB**
2. **Enable USB debugging**
3. **Run:** `npx expo start --android`
4. **Should auto-connect!**

---

## 📋 Quick USB Connection Steps

```bash
# 1. Connect phone via USB (enable USB debugging)
# 2. Start Metro with Android flag
npx expo start --android

# Metro will automatically:
# - Detect your device
# - Push bundle via USB
# - Open app automatically
```

---

## 💡 Why Input Gets Stuck

- Development build input fields can be buggy
- First character might trigger validation that blocks input
- USB connection bypasses this entirely

