# 🔧 Fix: Development Build Input Field Disabled

## The Problem

- **Development build** doesn't allow typing in the connection bar
- **Input field is disabled** or grayed out
- **Can't manually enter URL**

## ✅ Solution 1: Use ADB to Set Connection URL (Recommended)

**Set the dev server URL directly via command line:**

### Step 1: Connect Phone via USB

1. **Enable USB Debugging** on your phone:
   - Settings → About phone → Tap "Build number" 7 times
   - Settings → Developer options → Enable "USB debugging"

2. **Connect phone to computer** via USB

3. **Verify connection:**
   ```bash
   adb devices
   ```
   Should show your device listed

### Step 2: Start Metro with LAN Mode

```bash
npx expo start --lan
```

**Check terminal shows:** `exp://192.168.4.31:8081` (your IP)

### Step 3: Set Dev Server URL via ADB

**For Android:**
```bash
adb shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

**Or set it as a system property:**
```bash
adb shell setprop expo.modules.devclient.developer_url "exp://192.168.4.31:8081"
```

**Then restart the app:**
```bash
adb shell am force-stop com.travelitinerary.planner
adb shell am start -n com.travelitinerary.planner/.MainActivity
```

---

## ✅ Solution 2: Use Tunnel Mode + QR Code Scan

**Tunnel mode should work with QR code scan:**

### Step 1: Start with Tunnel

```bash
npx expo start --tunnel
```

### Step 2: Wait for "Tunnel ready"

Takes ~30-60 seconds

### Step 3: Scan QR Code in Dev Build

1. **Open development build app**
2. **Use the QR code scanner** (should be available even if input is disabled)
3. **Scan the tunnel QR code** from terminal
4. **Should connect!** 🎉

---

## ✅ Solution 3: Use USB Connection (Android Only)

**Connect via USB instead of WiFi:**

### Step 1: Connect Phone via USB

Enable USB debugging (see Solution 1)

### Step 2: Start Metro

```bash
npx expo start --android
```

### Step 3: Metro Should Auto-Connect

Metro will automatically connect via USB and push the bundle to your device.

---

## ✅ Solution 4: Clear App Data and Reconnect

**Sometimes the app caches the wrong connection:**

### Step 1: Clear App Data

```bash
adb shell pm clear com.travelitinerary.planner
```

### Step 2: Start Metro with LAN

```bash
npx expo start --lan
```

### Step 3: Open App Fresh

The app should now try to connect fresh and may show connection options.

---

## ✅ Solution 5: Rebuild Development Build with Proper Config

**If nothing works, rebuild with explicit dev client config:**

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

## 🎯 Recommended: Try These in Order

1. **ADB method** (Solution 1) - Most reliable
2. **Tunnel mode** (Solution 2) - Works if QR scanner works
3. **USB connection** (Solution 3) - Easiest if USB debugging works
4. **Clear app data** (Solution 4) - Quick reset
5. **Rebuild** (Solution 5) - Last resort

---

## 📋 Quick ADB Commands

```bash
# Check if device connected
adb devices

# Set dev server URL
adb shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"

# Restart app
adb shell am force-stop com.travelitinerary.planner
adb shell am start -n com.travelitinerary.planner/.MainActivity

# Clear app data
adb shell pm clear com.travelitinerary.planner
```

---

## 💡 Why Input is Disabled

- Some development builds disable manual input for security
- The connection URL is meant to be set via QR code or ADB
- Tunnel mode QR codes should still work even if input is disabled

