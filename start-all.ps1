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
npx expo start --offline --clear
"@ -PassThru -WorkingDirectory $rootDir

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
Write-Host "   Frontend: http://localhost:8081" -ForegroundColor White
Write-Host ""
Write-Host "Two windows opened:" -ForegroundColor Yellow
Write-Host "   1. Backend Server (Port 3000)" -ForegroundColor Gray
Write-Host "   2. Frontend Server (Metro Bundler)" -ForegroundColor Gray
Write-Host ""
Write-Host "Tips:" -ForegroundColor Cyan
Write-Host "   - Press 'w' in frontend window to open web browser" -ForegroundColor White
Write-Host "   - Press 'a' for Android emulator" -ForegroundColor White
Write-Host "   - Press 'i' for iOS simulator" -ForegroundColor White
Write-Host "   - Press 'r' to reload the app" -ForegroundColor White
Write-Host ""
Write-Host "To stop: Close both windows or press Ctrl+C" -ForegroundColor Yellow
Write-Host ""
