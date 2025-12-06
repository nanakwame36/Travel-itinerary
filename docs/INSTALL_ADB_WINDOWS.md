# 📱 Install ADB (Android Debug Bridge) on Windows

## Quick Install (Recommended)

### Option 1: Install via Android Studio (Easiest)

1. **Download Android Studio:**
   - https://developer.android.com/studio
   - Install it (includes ADB automatically)

2. **ADB will be at:**
   ```
   C:\Users\YourUsername\AppData\Local\Android\Sdk\platform-tools\adb.exe
   ```

3. **Add to PATH:**
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\Users\YourUsername\AppData\Local\Android\Sdk\platform-tools`

4. **Restart PowerShell** and test:
   ```bash
   adb devices
   ```

---

### Option 2: Standalone ADB (Faster, Smaller)

1. **Download Platform Tools:**
   - https://developer.android.com/tools/releases/platform-tools
   - Download "SDK Platform-Tools for Windows"

2. **Extract ZIP** to a folder (e.g., `C:\platform-tools`)

3. **Add to PATH:**
   - Search "Environment Variables" in Windows
   - Edit "Path" variable
   - Add: `C:\platform-tools`

4. **Restart PowerShell** and test:
   ```bash
   adb devices
   ```

---

## Verify Installation

```bash
adb version
```

Should show: `Android Debug Bridge version 1.0.41` (or similar)

---

## But First: Try Tunnel Mode (No ADB Needed!)

**You don't need ADB if tunnel mode works:**

```bash
npx expo start --tunnel
```

Then scan the QR code in your development build app. This is often easier than installing ADB!

