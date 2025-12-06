# Java Setup for Android Development

## ⚠️ Error: JAVA_HOME is not set

This error occurs because Android builds require Java Development Kit (JDK) to be installed and configured.

## 🎯 Two Solutions

### Option 1: Use EAS Build (Recommended - No Java Needed) ✅

**Easiest solution - builds in the cloud!**

```powershell
npm run build:dev:android
```

**Benefits:**
- ✅ No Java installation needed
- ✅ No environment variable setup
- ✅ Works immediately
- ✅ Builds in cloud (~10-20 minutes)
- ✅ Same result as local build

**Steps:**
1. Run: `npm run build:dev:android`
2. Wait for build to complete (~10-20 min)
3. Download APK from EAS dashboard
4. Install on your device/emulator

---

### Option 2: Install Java for Local Builds

**If you want to build locally:**

#### Step 1: Install Java JDK

1. **Download JDK 17 (LTS)** - Required for React Native:
   - Go to: https://adoptium.net/temurin/releases/
   - Select:
     - Version: **17 (LTS)**
     - Operating System: **Windows**
     - Architecture: **x64**
     - Package Type: **JDK**
   - Click **Download**

2. **Install JDK:**
   - Run the downloaded installer
   - Follow installation wizard
   - **Note the installation path** (usually `C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot`)

#### Step 2: Set JAVA_HOME Environment Variable

**Method A: Using PowerShell (Temporary - Current Session Only)**

```powershell
# Replace with your actual JDK path
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.9+9-hotspot"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

# Verify installation
java -version
```

**Method B: Using System Settings (Permanent)**

1. **Open System Environment Variables:**
   - Press `Win + R`
   - Type: `sysdm.cpl` and press Enter
   - Click **Advanced** tab
   - Click **Environment Variables**

2. **Add JAVA_HOME:**
   - Under **System variables**, click **New**
   - Variable name: `JAVA_HOME`
   - Variable value: `C:\Program Files\Eclipse Adoptium\jdk-17.0.9+9-hotspot` (your JDK path)
   - Click **OK**

3. **Update PATH:**
   - Find **Path** in System variables
   - Click **Edit**
   - Click **New**
   - Add: `%JAVA_HOME%\bin`
   - Click **OK** on all dialogs

4. **Restart PowerShell/Terminal:**
   - Close and reopen your terminal
   - Verify: `java -version`

#### Step 3: Verify Installation

```powershell
# Check Java version
java -version

# Should show something like:
# openjdk version "17.0.9" 2023-10-17
# OpenJDK Runtime Environment Temurin-17.0.9+9 (build 17.0.9+9)
# OpenJDK 64-Bit Server VM Temurin-17.0.9+9 (build 17.0.9+9, mixed mode, sharing)

# Check JAVA_HOME
echo $env:JAVA_HOME
```

#### Step 4: Try Building Again

```powershell
npx expo run:android
```

---

## 🎯 Recommendation

**Use EAS Build (Option 1)** - It's much easier and doesn't require any local setup!

If you need to build locally frequently, then install Java (Option 2).

---

## Troubleshooting

### "java: command not found" after setting JAVA_HOME
- Make sure you added `%JAVA_HOME%\bin` to PATH
- Restart your terminal/PowerShell
- Verify with: `java -version`

### Wrong Java version
- Android/React Native requires **JDK 17** (LTS)
- Don't use JDK 21 or newer - may cause compatibility issues
- Don't use JDK 11 or older - may not work with newer React Native

### Still getting errors
- Make sure you restarted your terminal after setting environment variables
- Try: `refreshenv` (if using Chocolatey) or restart your computer
- Verify JAVA_HOME points to the JDK folder (not JRE)

