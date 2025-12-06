# iOS Development Build - Troubleshooting

## App Won't Open / Crashes on Launch

### Issue 1: Developer Certificate Not Trusted

**Symptoms:**
- App installs but won't open
- Shows "Untrusted Developer" message
- App crashes immediately on launch

**Solution:**
1. Go to **Settings** > **General** > **VPN & Device Management** (or **Profiles & Device Management**)
2. Find the developer certificate (usually shows as "Expo" or "Apple Development")
3. Tap on it
4. Tap **"Trust [Developer Name]"**
5. Confirm by tapping **"Trust"** again
6. Go back and try opening the app

### Issue 2: App Crashes Immediately

**Check:**
1. Is your iOS version compatible? (iOS 13+ required)
2. Did you install the correct build? (development build, not Expo Go)
3. Check device storage - is there enough space?

**Solution:**
1. Delete the app
2. Restart your device
3. Reinstall from the build link
4. Trust the developer certificate (see Issue 1)

### Issue 3: Using Wrong App

**Symptoms:**
- App opens but shows Expo Go interface
- Can't connect to dev server
- Still seeing Worklets errors

**Solution:**
- Make sure you're using the **development build** you just installed
- **DO NOT** use Expo Go
- The development build app icon should say "Expo Dev Client" or your app name
- Uninstall Expo Go if you have it installed

### Issue 4: Can't Connect to Dev Server

**Symptoms:**
- App opens but shows "Unable to connect" or blank screen
- QR code scanner doesn't work

**Solution:**
1. Make sure your computer is running: `npm start`
2. Check that computer and device are on **same WiFi network**
3. Try manually entering the URL shown in terminal
4. Check firewall settings on your computer
5. Try using tunnel mode: `npm start -- --tunnel`

### Issue 5: Build Type Mismatch

**Symptoms:**
- App installs but crashes
- Error about simulator vs device build

**Solution:**
- If you built for simulator but using on device (or vice versa), rebuild:
  ```bash
  # For physical device
  eas build --profile development --platform ios
  
  # For simulator (requires macOS)
  eas build --profile development --platform ios --local
  ```

## Step-by-Step Fix

1. **Delete the app** from your device
2. **Restart your iPhone/iPad**
3. **Reinstall** from the build link
4. **Trust the developer** (Settings > General > Device Management)
5. **Open the app** - it should work now!

## Still Not Working?

### Check Build Status
- Go to: https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds
- Check if build status is "Finished" (not "Errored")

### Try Rebuilding
If the build is corrupted:
```bash
npm run build:dev:ios
```

### Check Device Logs
1. Connect device to Mac
2. Open Xcode > Window > Devices and Simulators
3. Select your device
4. Check Console for error messages

### Alternative: Use Simulator (Mac only)
If you have a Mac:
```bash
eas build --profile development --platform ios --local
```
This builds locally and installs in iOS Simulator.

## Quick Checklist

- [ ] Developer certificate trusted?
- [ ] Using development build (not Expo Go)?
- [ ] iOS version 13+?
- [ ] Enough storage space?
- [ ] Build status is "Finished"?
- [ ] Device and computer on same WiFi?
- [ ] Dev server running (`npm start`)?

## Need More Help?

- Check EAS build logs: https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds
- Expo Discord: https://chat.expo.dev
- EAS Docs: https://docs.expo.dev/build/introduction/

