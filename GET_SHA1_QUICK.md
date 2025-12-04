# 🔐 Quick Guide: Get SHA-1 Fingerprint

## Method 1: Build App (Easiest - Creates Keystore Automatically)

```bash
npx expo run:android
```

This will:

1. Create the debug keystore automatically
2. Build your Android app
3. Then you can get SHA-1

After build completes, run:

```bash
keytool -list -v -keystore %USERPROFILE%\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

Look for the line: `SHA1: XX:XX:XX:XX:...`

## Method 2: Use EAS CLI

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# View credentials
eas credentials
```

Select Android, and it will show your SHA-1.

## Method 3: Create Keystore Manually

If you want to create the keystore now (without building):

**Windows PowerShell:**

```powershell
keytool -genkey -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
```

**Windows CMD:**

```cmd
keytool -genkey -v -keystore %USERPROFILE%\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
```

Then get SHA-1:

```bash
keytool -list -v -keystore %USERPROFILE%\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

## Method 4: For Web Testing (Skip SHA-1)

If you're only testing on **web** right now:

- ✅ Google login works on web **without** SHA-1
- ✅ You can add SHA-1 later when you build Android
- ✅ Just add your Client ID to Supabase for now

## Quick PowerShell Script

Save this as `get-sha1.ps1`:

```powershell
$keystorePath = "$env:USERPROFILE\.android\debug.keystore"

if (-not (Test-Path $keystorePath)) {
    Write-Host "Keystore not found. Creating..." -ForegroundColor Yellow
    keytool -genkey -v -keystore $keystorePath -alias androiddebugkey -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
}

Write-Host "`nGetting SHA-1 fingerprint..." -ForegroundColor Cyan
$output = keytool -list -v -keystore $keystorePath -alias androiddebugkey -storepass android -keypass android 2>&1
$sha1 = $output | Select-String "SHA1:"

if ($sha1) {
    $fingerprint = ($sha1.ToString() -replace "SHA1:", "").Trim()
    Write-Host "`n✅ SHA-1 Fingerprint:" -ForegroundColor Green
    Write-Host $fingerprint -ForegroundColor Cyan
    Write-Host "`n📋 Copy this to Google Cloud Console!" -ForegroundColor Yellow
} else {
    Write-Host "Could not extract SHA-1" -ForegroundColor Red
}
```

Run: `.\get-sha1.ps1`

## Recommended: Just Build the App

The **easiest** way is to just build your Android app:

```bash
npx expo run:android
```

This automatically creates the keystore, and you can get SHA-1 after the build.

## Your Client ID (for reference)

```
251847557908-ed75c28eir1b3l5ablfvk8eikso4i6aa.apps.googleusercontent.com
```

## Next Steps

1. ✅ Get SHA-1 (use one of the methods above)
2. ✅ Add SHA-1 to Google Cloud Console → Your Android OAuth Client
3. ✅ Add Client ID to Supabase → Auth → Providers → Google
4. ✅ Test Google login!
