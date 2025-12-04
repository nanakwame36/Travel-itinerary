# EAS Development Build Setup Guide

## ✅ Pre-Build Checklist

### 1. Configuration Files (Already Done ✅)
- ✅ `eas.json` - Build profiles configured
- ✅ `babel.config.js` - Reanimated plugin configured (last plugin)
- ✅ `app.json` - Reanimated plugin added
- ✅ `package.json` - Build scripts added

### 2. Install EAS CLI
```bash
npm install -g eas-cli
```

### 3. Login to Expo
```bash
eas login
```
(Use your Expo account, or create one at https://expo.dev)

### 4. Configure Project
```bash
eas build:configure
```
(This will ask a few questions - use defaults)

## 🚀 Building Development Build

### For iOS (Simulator)
```bash
npm run build:dev:ios
```
or
```bash
eas build --profile development --platform ios
```

### For Android
```bash
npm run build:dev:android
```
or
```bash
eas build --profile development --platform android
```

## ⏱️ Build Process

1. **Upload** - Your code is uploaded to EAS servers (~2-5 min)
2. **Build** - Native build happens in the cloud (~10-20 min)
3. **Download** - You'll get a download link or QR code

## 📱 Installing the Build

### iOS
- **Simulator**: Build will be automatically installed if you have Xcode
- **Device**: Download `.ipa` file and install via:
  - TestFlight (recommended)
  - Direct install (requires Apple Developer account)

### Android
- Download `.apk` file from the build page
- Enable "Install from unknown sources" on your device
- Install the APK

## 🔄 Using Development Build

After installing the development build:

1. **Start Expo dev server:**
   ```bash
   npm start
   ```

2. **Open the development build app** on your device (not Expo Go)

3. **Scan the QR code** or enter the URL manually

4. Your app will load with **full Reanimated capabilities**! 🎉

## 🎯 What You Get

- ✅ Full Reanimated v4.2.0 functionality
- ✅ All animations working perfectly
- ✅ No version mismatches
- ✅ All A8/A9 features enabled
- ✅ Production-ready setup

## 🆚 Development Build vs Expo Go

| Feature | Expo Go | Development Build |
|---------|---------|-------------------|
| Reanimated v4 | ❌ Limited | ✅ Full |
| Custom Native Modules | ❌ No | ✅ Yes |
| Version Mismatches | ⚠️ Common | ✅ None |
| Build Time | 0 min | 10-20 min |
| Updates | Instant | Instant (JS only) |

## 📝 Notes

- **First build takes longer** (~20-30 min) - subsequent builds are faster
- **JS updates are instant** - you don't need to rebuild for code changes
- **Native changes require rebuild** - if you add new native modules
- **Free tier** - EAS has a generous free tier for development builds

## 🐛 Troubleshooting

### Build fails?
- Check `eas.json` configuration
- Ensure all dependencies are in `package.json`
- Check Expo SDK version compatibility

### Can't install on device?
- **iOS**: Need Apple Developer account (free for development)
- **Android**: Enable "Install from unknown sources"

### Still seeing Worklets error?
- Make sure you're using the **development build app**, not Expo Go
- Clear cache: `npm start -- --clear`

