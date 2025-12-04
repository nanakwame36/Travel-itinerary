# Fix Worklets Version Mismatch Script
Write-Host "🔧 Fixing Worklets Version Mismatch" -ForegroundColor Cyan
Write-Host ""

# Step 1: Find and stop Expo processes
Write-Host "Step 1: Checking for running Expo processes..." -ForegroundColor Yellow
$expoProcesses = Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object {
    try {
        $cmdLine = (Get-CimInstance Win32_Process -Filter "ProcessId = $($_.Id)").CommandLine
        $cmdLine -like "*expo*" -or $cmdLine -like "*metro*"
    } catch {
        $false
    }
}

if ($expoProcesses) {
    Write-Host "Found $($expoProcesses.Count) Expo/Metro process(es)" -ForegroundColor Yellow
    Write-Host "Please stop the Expo server manually (Ctrl+C) or press Enter to continue..." -ForegroundColor Yellow
    Read-Host
} else {
    Write-Host "No Expo processes found" -ForegroundColor Green
}

# Step 2: Clear cache
Write-Host ""
Write-Host "Step 2: Clearing Metro bundler cache..." -ForegroundColor Yellow
Write-Host "Run this command after stopping the server:" -ForegroundColor Cyan
Write-Host "  npm run start:clear" -ForegroundColor White
Write-Host ""
Write-Host "Or for a full reset:" -ForegroundColor Cyan
Write-Host "  npm run start:reset" -ForegroundColor White
Write-Host ""

# Step 3: Instructions for native builds
Write-Host "Step 3: For iOS/Android native builds:" -ForegroundColor Yellow
Write-Host "  npx expo run:ios      # Rebuild iOS app" -ForegroundColor White
Write-Host "  npx expo run:android  # Rebuild Android app" -ForegroundColor White
Write-Host ""
Write-Host "✅ Instructions complete!" -ForegroundColor Green
Write-Host "See FIX_WORKLETS.md for detailed instructions" -ForegroundColor Cyan


