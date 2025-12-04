# PowerShell script to restart backend and test

Write-Host "🛑 Stopping any running Node processes on port 3000..." -ForegroundColor Yellow
$processes = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
if ($processes) {
    $processes | ForEach-Object {
        Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue
        Write-Host "   Stopped process $_" -ForegroundColor Gray
    }
    Start-Sleep -Seconds 2
}

Write-Host "`n🚀 Starting backend server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; npm start" -WindowStyle Normal

Write-Host "⏳ Waiting for server to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "`n🧪 Testing API keys..." -ForegroundColor Cyan
node test-api-keys.js

Write-Host "`n🧪 Testing New York ranking..." -ForegroundColor Cyan
node test-new-york-ranking.js

Write-Host "`n🧪 Testing Yelp with NYC coordinates..." -ForegroundColor Cyan
node test-yelp-with-nyc.js

Write-Host "`n✅ Tests complete! Check the results above." -ForegroundColor Green

