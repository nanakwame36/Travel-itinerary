# Building iOS Apps on Windows - Complete Guide

## ✅ Your Setup

- **Building on:** Windows ✅ (Works perfectly with EAS!)
- **Testing on:** iPhone/iPad (Physical device)
- **Mac:** Available but not needed for building

## 🎯 Important: Where Things Happen

### Building (Windows)
- ✅ Run `npm run build:dev:ios` on Windows
- ✅ EAS builds in the cloud
- ✅ Get download link

### Installing (iPhone/iPad)
- ✅ Install app on your **iPhone/iPad** (not Mac!)
- ✅ Trust developer on your **iPhone/iPad** (not Mac!)
- ✅ Test app on your **iPhone/iPad** (not Mac!)

### Mac Usage
- Mac is **NOT needed** for building (EAS does it in cloud)
- Mac is **NOT needed** for testing (use your iPhone/iPad)
- Mac can be used for iOS Simulator (optional, not required)

## 📱 Step-by-Step: Install on iPhone/iPad

### Step 1: Install the App (ON YOUR IPHONE/IPAD)

1. **On your iPhone/iPad**, open **Safari** (not Chrome)
2. **Go to the build link:**
   ```
   https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds/a81dafd1-bf04-4a7d-a3d0-58aa4d4e0ccb
   ```
3. **Tap "Install"** or **"Download"**
4. **Wait for installation** to complete
5. **App icon appears** on your iPhone/iPad home screen

### Step 2: Trust Developer (ON YOUR IPHONE/IPAD)

1. **On your iPhone/iPad**, go to **Settings**
2. **Tap General**
3. **Tap VPN & Device Management** (or **Profiles & Device Management**)
4. **NOW you'll see** a section called **"Developer App"** or **"Enterprise App"**
   - ⚠️ This **ONLY appears on the device where you installed the app**
   - ⚠️ It will **NOT appear on your Mac**
5. **Tap the developer profile**
6. **Tap "Trust [Developer Name]"**
7. **Confirm** by tapping **"Trust"** again

### Step 3: Open the App (ON YOUR IPHONE/IPAD)

1. **On your iPhone/iPad**, go to home screen
2. **Find the app** (may say "Expo Dev Client")
3. **Tap to open** - it should work!

## 🔄 Development Workflow

### Daily Development

1. **On Windows:** Make code changes
2. **On Windows:** Run `npm start` (dev server)
3. **On iPhone/iPad:** Open the development build app
4. **On iPhone/iPad:** Scan QR code or enter URL
5. **On iPhone/iPad:** See changes instantly (hot reload)

### Rebuilding (Only when needed)

Only rebuild if you:
- Add new native modules
- Change native configuration
- Update Expo SDK

```bash
# On Windows
npm run build:dev:ios
```

## 🎯 Key Points

- ✅ **Build on Windows** - EAS handles everything in cloud
- ✅ **Test on iPhone/iPad** - Physical device
- ✅ **Developer profile** appears on device, not Mac
- ✅ **No Mac required** for building or testing
- ✅ **Mac optional** - Only needed for iOS Simulator (not required)

## 🆘 Troubleshooting

### "Profile doesn't appear on Mac"
- ✅ **This is normal!** Profile only appears on the device where you installed the app
- ✅ Check on your **iPhone/iPad** instead

### "App won't install on iPhone/iPad"
- Make sure you're using **Safari** (not Chrome)
- Check iOS version (needs iOS 13+)
- Try the link again

### "Can't connect to dev server"
- Make sure Windows computer and iPhone/iPad are on **same WiFi**
- Check firewall on Windows
- Try tunnel mode: `npm start -- --tunnel`

## 📝 Summary

**Windows = Building** ✅  
**iPhone/iPad = Testing** ✅  
**Mac = Optional** (not needed)

The developer profile and app installation happen on your **iPhone/iPad**, not your Mac!

