# Server Status Check Script
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   SERVER STATUS CHECK" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check Backend (Port 3000)
Write-Host "=== Backend (Port 3000) ===" -ForegroundColor Yellow
$backendPort = netstat -ano | Select-String ":3000" | Select-String "LISTENING"
if ($backendPort) {
    Write-Host "✅ Backend is LISTENING on port 3000" -ForegroundColor Green
    Write-Host "   Connection: $backendPort" -ForegroundColor Gray
} else {
    Write-Host "❌ Backend is NOT listening on port 3000" -ForegroundColor Red
}

# Test Backend Health
Write-Host "`nTesting backend health endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -UseBasicParsing -TimeoutSec 3
    Write-Host "✅ Backend is RESPONDING: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend not responding: $($_.Exception.Message)" -ForegroundColor Red
}

# Check Frontend/Expo (Port 8081)
Write-Host "`n=== Frontend/Expo (Port 8081) ===" -ForegroundColor Yellow
$expoPort = netstat -ano | Select-String ":8081" | Select-String "LISTENING"
if ($expoPort) {
    Write-Host "✅ Expo server is LISTENING on port 8081" -ForegroundColor Green
    Write-Host "   Connection: $expoPort" -ForegroundColor Gray
} else {
    Write-Host "❌ Expo server is NOT running on port 8081" -ForegroundColor Red
}

# Check Node Processes
Write-Host "`n=== Node.js Processes ===" -ForegroundColor Yellow
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "✅ Found $($nodeProcesses.Count) Node.js process(es):" -ForegroundColor Green
    $nodeProcesses | Format-Table Id, ProcessName, StartTime, @{Label="Memory(MB)";Expression={[math]::Round($_.WorkingSet64/1MB,2)}} -AutoSize
} else {
    Write-Host "❌ No Node.js processes found" -ForegroundColor Red
}

Write-Host "`n========================================`n" -ForegroundColor Cyan

# Quick Start Commands
Write-Host "To start servers:" -ForegroundColor Cyan
Write-Host "  Backend:  cd backend; node server.js" -ForegroundColor White
Write-Host "  Frontend: npm start" -ForegroundColor White
Write-Host "`n" -ForegroundColor Cyan

