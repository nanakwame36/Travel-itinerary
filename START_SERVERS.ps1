# Start Both Servers Script
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   STARTING SERVERS" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Get the script directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

# Start Backend
Write-Host "Starting Backend Server..." -ForegroundColor Yellow
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:scriptPath
    Set-Location backend
    node server.js
}
Write-Host "✅ Backend job started (Job ID: $($backendJob.Id))" -ForegroundColor Green
Write-Host "   Check status: Get-Job -Id $($backendJob.Id) | Receive-Job" -ForegroundColor Gray

# Wait a moment
Start-Sleep -Seconds 2

# Start Frontend
Write-Host "`nStarting Frontend (Expo)..." -ForegroundColor Yellow
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:scriptPath
    npm start
}
Write-Host "✅ Frontend job started (Job ID: $($frontendJob.Id))" -ForegroundColor Green
Write-Host "   Check status: Get-Job -Id $($frontendJob.Id) | Receive-Job" -ForegroundColor Gray

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Servers starting in background..." -ForegroundColor Cyan
Write-Host "   Run CHECK_SERVERS.ps1 to verify" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Show job status
Write-Host "`nJob Status:" -ForegroundColor Yellow
Get-Job | Format-Table Id, Name, State, HasMoreData -AutoSize

