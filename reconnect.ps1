# Quick Reconnect Script for Development Build
# Run this whenever the app loses connection

$deviceId = "2cb2e4"
$adbPath = "C:\Users\16466\Downloads\platform-tools-latest-windows\platform-tools\adb.exe"

# Check if using tunnel or LAN mode
# For tunnel mode, you'll need to update the URL with the actual tunnel URL
# For LAN mode, use: exp://192.168.4.31:8081

# Default to LAN mode (update if using tunnel)
$url = "exp://192.168.4.31:8081"

Write-Output "🔌 Reconnecting development build..."
Write-Output "Device: $deviceId"
Write-Output "URL: $url"

# Set connection URL
& $adbPath -s $deviceId shell am broadcast -a host.exp.exponent.LAUNCHER -e url $url

Start-Sleep -Seconds 1

# Restart app
& $adbPath -s $deviceId shell am force-stop com.travelitinerary.planner
Start-Sleep -Seconds 1
& $adbPath -s $deviceId shell am start -n com.travelitinerary.planner/.MainActivity

Write-Output "✅ Reconnected! App should be opening now."

