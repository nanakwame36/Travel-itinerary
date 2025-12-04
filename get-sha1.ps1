# Get SHA-1 Fingerprint for Android Debug Keystore
# Run: .\get-sha1.ps1

$keystorePath = "$env:USERPROFILE\.android\debug.keystore"
$androidDir = "$env:USERPROFILE\.android"

Write-Host "`n🔐 Getting SHA-1 Fingerprint for Android" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Create .android directory if it doesn't exist
if (-not (Test-Path $androidDir)) {
    Write-Host "`nCreating .android directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $androidDir -Force | Out-Null
}

# Check if keystore exists
if (-not (Test-Path $keystorePath)) {
    Write-Host "`n⚠️  Debug keystore not found!" -ForegroundColor Yellow
    Write-Host "Creating debug keystore..." -ForegroundColor Yellow
    Write-Host "This may take a moment..." -ForegroundColor Gray
    
    keytool -genkey -v -keystore $keystorePath -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Keystore created successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to create keystore" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Found existing keystore" -ForegroundColor Green
}

# Get SHA-1 fingerprint
Write-Host "`nExtracting SHA-1 fingerprint..." -ForegroundColor Yellow

$output = keytool -list -v -keystore $keystorePath -alias androiddebugkey -storepass android -keypass android 2>&1

if ($LASTEXITCODE -eq 0) {
    $sha1 = $output | Select-String "SHA1:"
    
    if ($sha1) {
        $fingerprint = ($sha1.ToString() -replace "SHA1:", "").Trim()
        
        Write-Host "`n" -NoNewline
        Write-Host "=" * 50 -ForegroundColor Cyan
        Write-Host "✅ SHA-1 Fingerprint:" -ForegroundColor Green
        Write-Host "=" * 50 -ForegroundColor Cyan
        Write-Host $fingerprint -ForegroundColor Cyan
        Write-Host "=" * 50 -ForegroundColor Cyan
        
        Write-Host "`n📋 Next Steps:" -ForegroundColor Yellow
        Write-Host "1. Copy the SHA-1 fingerprint above" -ForegroundColor White
        Write-Host "2. Go to Google Cloud Console" -ForegroundColor White
        Write-Host "3. Open your Android OAuth Client" -ForegroundColor White
        Write-Host "4. Paste SHA-1 in 'SHA-1 certificate fingerprint' field" -ForegroundColor White
        Write-Host "5. Save" -ForegroundColor White
        
        # Copy to clipboard if possible
        try {
            $fingerprint | Set-Clipboard
            Write-Host "`n✅ SHA-1 copied to clipboard!" -ForegroundColor Green
        } catch {
            Write-Host "`n💡 Tip: SHA-1 is displayed above, copy it manually" -ForegroundColor Gray
        }
    } else {
        Write-Host "❌ Could not find SHA-1 in output" -ForegroundColor Red
        Write-Host "`nFull output:" -ForegroundColor Yellow
        Write-Host $output
    }
} else {
    Write-Host "❌ Error running keytool" -ForegroundColor Red
    Write-Host $output
    exit 1
}

Write-Host "`n"

