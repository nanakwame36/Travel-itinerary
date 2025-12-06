# ============================================
# UNIFIED STARTUP SCRIPT
# Starts Backend + Frontend Together
# ============================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Travel Itinerary App - Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get the current directory
$rootDir = Get-Location
$backendDir = Join-Path $rootDir "backend"

# Check if backend directory exists
if (-not (Test-Path $backendDir)) {
    Write-Host "ERROR: Backend directory not found!" -ForegroundColor Red
    Write-Host "   Expected: $backendDir" -ForegroundColor Yellow
    exit 1
}

# Stop any existing servers
Write-Host "Stopping any existing servers..." -ForegroundColor Yellow
Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { 
    $_.Path -like "*node.exe*" 
} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1

# ============================================
# START BACKEND SERVER
# ============================================
Write-Host ""
Write-Host "[1/2] Starting Backend Server..." -ForegroundColor Green
Write-Host "   Port: 3000" -ForegroundColor Gray
Write-Host "   Directory: backend\" -ForegroundColor Gray

$backendWindow = Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
`$Host.UI.RawUI.WindowTitle = 'Backend Server (Port 3000)'
Write-Host '========================================' -ForegroundColor Green
Write-Host '  Backend Server' -ForegroundColor Green
Write-Host '========================================' -ForegroundColor Green
Write-Host ''
Write-Host 'Port: 3000' -ForegroundColor Cyan
Write-Host 'Directory: backend\' -ForegroundColor Cyan
Write-Host ''
Set-Location '$rootDir\backend'
node server.js
"@ -PassThru -WorkingDirectory $rootDir

# Wait for backend to start
Write-Host "   Waiting for backend to initialize..." -ForegroundColor Yellow
$backendReady = $false
$maxAttempts = 15
$attempt = 0

while (-not $backendReady -and $attempt -lt $maxAttempts) {
    Start-Sleep -Seconds 1
    $attempt++
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -TimeoutSec 1 -UseBasicParsing -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            $backendReady = $true
            Write-Host "   Backend is ready!" -ForegroundColor Green
        }
    } catch {
        Write-Host "   Attempt $attempt/$maxAttempts..." -ForegroundColor Gray -NoNewline
        Write-Host "`r" -NoNewline
    }
}

if (-not $backendReady) {
    Write-Host "   Backend may still be starting..." -ForegroundColor Yellow
}

# ============================================
# START FRONTEND SERVER
# ============================================
Write-Host ""
Write-Host "[2/2] Starting Frontend Server..." -ForegroundColor Green
Write-Host "   Port: 8081 (Metro Bundler)" -ForegroundColor Gray
Write-Host "   Directory: root\" -ForegroundColor Gray

$frontendWindow = Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
`$Host.UI.RawUI.WindowTitle = 'Frontend Server (Metro Bundler)'
Write-Host '========================================' -ForegroundColor Magenta
Write-Host '  Frontend Server (Metro)' -ForegroundColor Magenta
Write-Host '========================================' -ForegroundColor Magenta
Write-Host ''
Write-Host 'Port: 8081' -ForegroundColor Cyan
Write-Host 'Web: http://localhost:8081' -ForegroundColor Cyan
Write-Host ''
Write-Host 'Press 'w' to open in web browser' -ForegroundColor Yellow
Write-Host ''
Set-Location '$rootDir'
npx expo start --tunnel --clear
"@ -PassThru -WorkingDirectory $rootDir

# ============================================
# CHECK FOR ANDROID DEVICE (Optional Reconnect)
# ============================================
Write-Host ""
Write-Host "[Optional] Checking for Android device..." -ForegroundColor Cyan

$adbPath = Join-Path $rootDir "..\..\Downloads\platform-tools-latest-windows\platform-tools\adb.exe"
if (-not (Test-Path $adbPath)) {
    # Try alternative common locations
    $adbPath = "C:\Users\$env:USERNAME\Downloads\platform-tools-latest-windows\platform-tools\adb.exe"
}

if (Test-Path $adbPath) {
    try {
        $devices = & $adbPath devices 2>$null | Select-String "device$" | ForEach-Object { ($_ -split '\s+')[0] } | Where-Object { $_ -ne "List" -and $_ -ne "" }
        
        if ($devices -and $devices.Count -gt 0) {
            $deviceId = $devices[0]
            Write-Host "   Device found: $deviceId" -ForegroundColor Green
            Write-Host ""
            $reconnect = Read-Host "   Reconnect development build? (y/n)"
            
            if ($reconnect -eq "y" -or $reconnect -eq "Y") {
                Write-Host "   Reconnecting..." -ForegroundColor Yellow
                
                # Wait a bit for Metro to start
                Start-Sleep -Seconds 3
                
                # Try to get tunnel URL (if tunnel mode is ready)
                # For now, use LAN mode URL (will be updated when tunnel is ready)
                $url = "exp://192.168.4.31:8081"
                
                # Set connection URL
                & $adbPath -s $deviceId shell am broadcast -a host.exp.exponent.LAUNCHER -e url $url 2>$null
                Start-Sleep -Seconds 1
                
                # Restart app
                & $adbPath -s $deviceId shell am force-stop com.travelitinerary.planner 2>$null
                Start-Sleep -Seconds 1
                & $adbPath -s $deviceId shell am start -n com.travelitinerary.planner/.MainActivity 2>$null
                
                Write-Host "   ✅ Reconnected! Check your phone." -ForegroundColor Green
                Write-Host "   Note: If using tunnel mode, you may need to update the URL manually" -ForegroundColor Yellow
                Write-Host "   or scan the QR code once tunnel is ready." -ForegroundColor Yellow
            }
        } else {
            Write-Host "   No devices found (this is OK)" -ForegroundColor Gray
            Write-Host "   Connect your phone via USB and run .\reconnect.ps1 to reconnect" -ForegroundColor Gray
        }
    } catch {
        Write-Host "   Could not check for devices (this is OK)" -ForegroundColor Gray
    }
} else {
    Write-Host "   ADB not found (this is OK)" -ForegroundColor Gray
    Write-Host "   Install ADB or use QR code scanner to connect" -ForegroundColor Gray
}

# ============================================
# SUMMARY
# ============================================
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Both Servers Started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Server Status:" -ForegroundColor Cyan
Write-Host "   Backend:  http://localhost:3000" -ForegroundColor White
Write-Host "   Frontend: http://localhost:8081 (Tunnel Mode)" -ForegroundColor White
Write-Host ""
Write-Host "Two windows opened:" -ForegroundColor Yellow
Write-Host "   1. Backend Server (Port 3000)" -ForegroundColor Gray
Write-Host "   2. Frontend Server (Metro Bundler - Tunnel Mode)" -ForegroundColor Gray
Write-Host ""
Write-Host "Tips:" -ForegroundColor Cyan
Write-Host "   - Press 'w' in frontend window to open web browser" -ForegroundColor White
Write-Host "   - Press 'a' for Android emulator" -ForegroundColor White
Write-Host "   - Press 'i' for iOS simulator" -ForegroundColor White
Write-Host "   - Press 'r' to reload the app" -ForegroundColor White
Write-Host "   - Wait for 'Tunnel ready' then scan QR code or run .\reconnect.ps1" -ForegroundColor White
Write-Host ""
Write-Host "Development Build:" -ForegroundColor Cyan
Write-Host "   - Tunnel mode is more stable and reconnects better" -ForegroundColor White
Write-Host "   - Once tunnel is ready, scan QR code or run .\reconnect.ps1" -ForegroundColor White
Write-Host "   - Keep Metro running to maintain connection" -ForegroundColor White
Write-Host ""
Write-Host "To stop: Close both windows or press Ctrl+C" -ForegroundColor Yellow
Write-Host ""
