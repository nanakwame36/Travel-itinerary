# 📦 ADB Extraction Guide

## The Problem

You're getting an error because `C:\platform-tools\adb.exe` doesn't exist yet. You need to extract the downloaded ZIP file first.

---

## Step-by-Step Extraction

### Step 1: Download Platform Tools

1. **Go to:** https://developer.android.com/tools/releases/platform-tools
2. **Download:** "SDK Platform-Tools for Windows" (ZIP file)
3. **Save** to your Downloads folder

---

### Step 2: Extract the ZIP File

**Option A: Extract to C:\platform-tools (Recommended)**

1. **Right-click** the downloaded ZIP file
2. **Select:** "Extract All..." or "Extract to..."
3. **Choose destination:** `C:\platform-tools`
4. **Click "Extract"**

**Option B: Extract to Your User Folder**

1. **Right-click** the ZIP file
2. **Select:** "Extract All..."
3. **Choose destination:** `C:\Users\16466\platform-tools`
4. **Click "Extract"**

---

### Step 3: Verify Extraction

**After extraction, you should have:**

```
C:\platform-tools\
  ├── adb.exe
  ├── AdbWinApi.dll
  ├── AdbWinUsbApi.dll
  ├── fastboot.exe
  └── (other files)
```

**Or if you extracted to user folder:**

```
C:\Users\16466\platform-tools\
  ├── adb.exe
  ├── AdbWinApi.dll
  └── (other files)
```

---

### Step 4: Test ADB

**If extracted to C:\platform-tools:**
```powershell
C:\platform-tools\adb.exe devices
```

**If extracted to user folder:**
```powershell
C:\Users\16466\platform-tools\adb.exe devices
```

**Or use the full path wherever you extracted it:**
```powershell
# Replace with your actual path
C:\path\to\platform-tools\adb.exe devices
```

---

## Quick Check: Find Where You Extracted It

**If you're not sure where you extracted it:**

1. **Search Windows** for "adb.exe"
2. **Right-click** the found file
3. **Select:** "Open file location"
4. **Note the path** - that's where you extracted it

**Then use that path:**
```powershell
# Example if found at C:\Users\16466\Downloads\platform-tools
C:\Users\16466\Downloads\platform-tools\adb.exe devices
```

---

## Common Extraction Locations

- `C:\platform-tools\` ✅ (Recommended)
- `C:\Users\16466\platform-tools\`
- `C:\Users\16466\Downloads\platform-tools\`
- `C:\Users\16466\Desktop\platform-tools\`

**Use whichever path you extracted to!**

---

## After Extraction Works

Once `adb.exe devices` works, you can:

1. **Connect phone via USB**
2. **Enable USB debugging**
3. **Set dev server URL:**
   ```powershell
   C:\platform-tools\adb.exe shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
   ```

---

## Still Having Issues?

**Check:**
- [ ] Did you download the ZIP file?
- [ ] Did you extract the ZIP file?
- [ ] Where did you extract it? (check the path)
- [ ] Does `adb.exe` exist in that folder?

**If you haven't extracted yet:**
1. Find the downloaded ZIP file
2. Right-click → Extract All
3. Choose `C:\platform-tools` as destination
4. Then test: `C:\platform-tools\adb.exe devices`

