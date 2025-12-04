# Fix Worklets Version Mismatch

## Problem
```
ERROR [runtime not ready]: WorkletsError: [Worklets] Mismatch between JavaScript part and native part of Worklets (0.7.1 vs 0.5.1).
```

## Solution

### For Web (Current Platform)
1. **Stop the current Expo server** (Ctrl+C in the terminal)
2. **Clear cache and restart:**
   ```powershell
   npm run start:clear
   ```
   Or:
   ```powershell
   npx expo start --offline --clear
   ```

### For iOS (If testing on iOS device/simulator)
1. **Stop the server**
2. **Clear cache:**
   ```powershell
   npm run start:reset
   ```
3. **Rebuild the native app:**
   ```powershell
   npx expo run:ios
   ```
   This will rebuild the iOS app with the correct native modules.

### For Android (If testing on Android device/emulator)
1. **Stop the server**
2. **Clear cache:**
   ```powershell
   npm run start:reset
   ```
3. **Rebuild the native app:**
   ```powershell
   npx expo run:android
   ```
   This will rebuild the Android app with the correct native modules.

## Why This Happens
- `react-native-reanimated@4.2.0` depends on `react-native-worklets@0.7.1`
- The native part of the app was built with an older version (0.5.1)
- After installing new packages, native modules need to be rebuilt

## Quick Fix (Web Only)
If you're only testing on web, just clear the cache:
```powershell
npm run web:clear
```

## Full Reset (All Platforms)
If the issue persists:
```powershell
# Clear all caches
npm run start:reset

# Then rebuild for your platform
npx expo run:ios      # For iOS
npx expo run:android  # For Android
```


