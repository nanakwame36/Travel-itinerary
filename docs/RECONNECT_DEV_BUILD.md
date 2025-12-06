# 🔌 Reconnect Development Build After Disconnection

## The Problem

- **App was connected** ✅
- **You pressed home button** (app went to background)
- **App lost connection** ❌
- **Now showing connection error**

## Why This Happens

- App loses connection when it goes to background
- Dev server URL might not persist
- App needs to reconnect when reopened

---

## ✅ Solution 1: Reconnect via ADB (Quickest)

### Step 1: Reconnect USB

1. **Connect phone via USB** (temporarily)
2. **Enable USB debugging** (if not already enabled)

### Step 2: Verify Device

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe devices
```

Should show your device.

### Step 3: Make Sure Metro is Running

**In Metro terminal, should show:**
- `Metro waiting on exp://192.168.4.31:8081` (LAN mode)
- OR tunnel URL (if using tunnel mode)

### Step 4: Set Connection URL

**For LAN mode:**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
```

**For tunnel mode:**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://xxx.tunnel.exp.direct:80"
```
(Replace with actual tunnel URL)

### Step 5: Open App

**Option A: Via ADB**
```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am start -n com.travelitinerary.planner/.MainActivity
```

**Option B: Manually**
- Just open the development build app on your phone
- It should reconnect

### Step 6: Disconnect USB Again

Once connected, you can disconnect USB again!

---

## ✅ Solution 2: Use Tunnel Mode (No USB Needed)

**Tunnel mode is more persistent:**

### Step 1: Stop Metro (Ctrl+C)

### Step 2: Start with Tunnel

```bash
npx expo start --tunnel
```

### Step 3: Wait for Tunnel Ready

Get the tunnel URL (like `exp://xxx.tunnel.exp.direct:80`)

### Step 4: Set URL (Need USB for this one time)

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://xxx.tunnel.exp.direct:80"
```

### Step 5: Open App

Tunnel mode is more stable and reconnects better.

---

## ✅ Solution 3: Quick Reconnect Script

**Create a PowerShell script for easy reconnection:**

Save as `reconnect-dev-build.ps1`:

```powershell
$deviceId = "2cb2e4"
$adbPath = "C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe"
$url = "exp://192.168.4.31:8081"  # Change if using tunnel

& $adbPath -s $deviceId shell am broadcast -a host.exp.exponent.LAUNCHER -e url $url
Start-Sleep -Seconds 1
& $adbPath -s $deviceId shell am start -n com.travelitinerary.planner/.MainActivity
Write-Output "✅ Reconnected!"
```

**Then just run:**
```powershell
.\reconnect-dev-build.ps1
```

---

## 💡 Tips to Prevent Disconnection

1. **Keep app in foreground** - Don't press home button
2. **Use tunnel mode** - More stable, reconnects better
3. **Keep Metro running** - Don't close the terminal
4. **Same WiFi network** - Phone and computer on same network

---

## 🎯 Quick Fix Right Now

**Fastest way to reconnect:**

1. **Reconnect USB** (temporarily)
2. **Run:**
   ```powershell
   C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://192.168.4.31:8081"
   ```
3. **Open app on phone**
4. **Disconnect USB** once connected

---

## 🔄 If This Keeps Happening

**Consider using tunnel mode permanently:**
- More stable connection
- Reconnects automatically better
- Works even if app goes to background

**Or keep USB connected during development** (if that's convenient for you).

