# 🔗 Set Tunnel URL for Development Build

## Tunnel Mode is Ready!

Your Metro is running in tunnel mode. Now we need to set the tunnel URL in your development build app.

---

## Step 1: Find Tunnel URL

**The tunnel URL should be visible in your Metro terminal.**

**Look for a line that shows:**
```
exp://xxx.tunnel.exp.direct:80
```

**Or it might be shown as:**
- `Tunnel: exp://xxx.tunnel.exp.direct:80`
- `URL: exp://xxx.tunnel.exp.direct:80`
- Or just the URL somewhere in the output

**The format is:** `exp://[random-characters].tunnel.exp.direct:80`

---

## Step 2: Set Tunnel URL via ADB

**Once you have the tunnel URL, run:**

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "exp://xxx.tunnel.exp.direct:80"
```

**Replace `xxx.tunnel.exp.direct:80` with your actual tunnel URL!**

---

## Step 3: Restart App

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am force-stop com.travelitinerary.planner
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am start -n com.travelitinerary.planner/.MainActivity
```

---

## Alternative: Use QR Code Scanner

**Even if input field is buggy, QR scanner might work:**

1. **Open development build app** on phone
2. **Use QR code scanner** (should be available)
3. **Scan the QR code** from Metro terminal
4. **The QR code contains the tunnel URL!**

---

## If You Can't Find Tunnel URL

**Try these:**

1. **Scroll up in Metro terminal** - URL might be above QR code
2. **Look for "exp://" anywhere** in the terminal output
3. **Check if there's a separate line** showing the URL
4. **Try scanning QR code** - it contains the URL

---

## Quick Command (Once You Have URL)

**Replace `YOUR_TUNNEL_URL` with actual URL:**

```powershell
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am broadcast -a host.exp.exponent.LAUNCHER -e url "YOUR_TUNNEL_URL"
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am force-stop com.travelitinerary.planner
C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe -s 2cb2e4 shell am start -n com.travelitinerary.planner/.MainActivity
```

---

## Why Tunnel Mode is Better

- ✅ Works even on different networks
- ✅ Bypasses firewall issues
- ✅ More stable connection
- ✅ Reconnects better after app goes to background

---

## Next Steps

1. **Find tunnel URL** in Metro terminal (look for `exp://xxx.tunnel.exp.direct:80`)
2. **Share it with me** OR set it yourself using the commands above
3. **Restart app** - should connect!

