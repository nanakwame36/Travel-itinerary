# 🔐 Android SHA-1 Certificate Fingerprint Setup

## Your Google OAuth Client ID

```
251847557908-ed75c28eir1b3l5ablfvk8eikso4i6aa.apps.googleusercontent.com
```

## Getting SHA-1 Fingerprint for Expo Android App

### Method 1: Using Expo Credentials Manager (Recommended)

```bash
npx expo credentials:manager
```

1. Select **Android**
2. Choose **View credentials** or **Generate new credentials**
3. The SHA-1 fingerprint will be displayed

### Method 2: Using Debug Keystore (For Development)

**Windows PowerShell:**

```powershell
keytool -list -v -keystore $env:USERPROFILE\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

**Windows CMD:**

```cmd
keytool -list -v -keystore %USERPROFILE%\.android\debug.keystore -alias androiddebugkey -storepass android -keypass android
```

**Mac/Linux:**

```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

**Look for:**

```
SHA1: 12:34:56:78:90:AB:CD:EF:12:34:56:78:90:AB:CD:EF:AA:BB:CC:DD
```

### Method 3: Using EAS Build (For Production)

```bash
# Install EAS CLI if not installed
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build Android app (this will show SHA-1)
eas build --platform android
```

The build output will show your SHA-1 fingerprint.

### Method 4: Extract from Existing Keystore

If you already have a keystore file:

```bash
keytool -list -v -keystore path/to/your/keystore.jks -alias your-alias-name
```

You'll be prompted for the keystore password.

## Quick PowerShell Command (Windows)

Run this in PowerShell to get SHA-1 from debug keystore:

```powershell
$sha1 = keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android 2>&1 | Select-String "SHA1:"
Write-Host "SHA-1 Fingerprint:" -ForegroundColor Green
Write-Host $sha1 -ForegroundColor Cyan
```

## Adding SHA-1 to Google Cloud Console

1. **Go to Google Cloud Console:**
   - https://console.cloud.google.com/apis/credentials

2. **Find your OAuth 2.0 Client ID:**
   - Click on the Android client ID (or create one)

3. **Add SHA-1 Fingerprint:**
   - Paste your SHA-1 fingerprint in the "SHA-1 certificate fingerprint" field
   - Format: `12:34:56:78:90:AB:CD:EF:12:34:56:78:90:AB:CD:EF:AA:BB:CC:DD`
   - No spaces, colons only

4. **Save**

## Important Notes

### For Development:

- Use the **debug keystore** SHA-1
- Location: `%USERPROFILE%\.android\debug.keystore`
- Default password: `android`
- Default alias: `androiddebugkey`

### For Production:

- Use your **production keystore** SHA-1
- You'll need to create this with EAS or manually
- Keep this keystore secure!

### Multiple SHA-1 Fingerprints:

- You can add **multiple** SHA-1 fingerprints
- Add one for debug, one for production
- Google allows multiple fingerprints per app

## Troubleshooting

### "Keystore file not found"

- The debug keystore is created automatically when you first build
- Try building your app first: `npx expo run:android`
- Or create manually with `keytool`

### "Invalid fingerprint format"

- Make sure format is: `XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX:XX`
- 20 pairs of hex digits separated by colons
- No spaces

### "Fingerprint doesn't match"

- Make sure you're using the correct keystore
- Debug vs Production keystores have different fingerprints
- Rebuild your app after adding SHA-1

## Quick Reference

**Your Client ID:**

```
251847557908-ed75c28eir1b3l5ablfvk8eikso4i6aa.apps.googleusercontent.com
```

**Debug Keystore Location:**

```
%USERPROFILE%\.android\debug.keystore
```

**Default Password:** `android`  
**Default Alias:** `androiddebugkey`

## Next Steps

1. ✅ Get SHA-1 fingerprint (use one of the methods above)
2. ✅ Add SHA-1 to Google Cloud Console Android OAuth client
3. ✅ Add Client ID to Supabase (if not already done)
4. ✅ Test Google login on Android device/emulator

## Testing

After adding SHA-1:

1. Build your Android app: `npx expo run:android`
2. Try Google login
3. Should work without "Invalid fingerprint" errors
