# Installing Android Development Build

## ⚠️ Error: "No development build installed"

This means you need to install a **development build** on your Android emulator, not just use Expo Go.

## 🚀 Solution: Build and Install Development Build

### Option 1: Build with EAS (Recommended - Full Capability) ✅

**This gives you full Reanimated capability!**

#### Step 1: Build APK

```bash
npm run build:dev:android
```

**What happens:**
- Builds in cloud (~10-20 minutes)
- Creates APK file
- You get download link

#### Step 2: Download APK

1. **Get the download link** from terminal or EAS dashboard:
   - https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds

2. **Download the APK file** to your computer

#### Step 3: Install on Emulator

**Method A: Drag and Drop (Easiest)**
1. **Make sure emulator is running**
2. **Drag the APK file** into the emulator window
3. **Follow installation prompts**
4. **Done!**

**Method B: Using ADB**
```bash
# Make sure emulator is running
adb devices

# Install APK
adb install path/to/your-app.apk
```

#### Step 4: Run Your App

1. **Start dev server:**
   ```bash
   npm start
   ```

2. **Open the development build app** on emulator (not Expo Go)

3. **Scan QR code** or enter URL manually

4. **Your app loads with full capability!** 🎉

---

### Option 2: Use Expo Go (Quick Test - Limited) ⚠️

**For quick testing without building:**

1. **Install Expo Go** on emulator:
   - Open Play Store in emulator
   - Search "Expo Go"
   - Install

2. **Run your app:**
   ```bash
   npm start
   # Press 'a' for Android
   ```

3. **Open Expo Go** and scan QR code

**Limitations:**
- ⚠️ Limited animations (Worklets errors)
- ⚠️ Some features don't work fully
- ✅ But works immediately, no build needed

---

## 🎯 Recommended: Build Development Build

**For full capability, build the development build:**

```bash
npm run build:dev:android
```

**Then install the APK on your emulator.**

---

## 📋 Quick Checklist

- [ ] Build APK: `npm run build:dev:android`
- [ ] Download APK from EAS dashboard
- [ ] Start Android emulator
- [ ] Install APK (drag & drop or `adb install`)
- [ ] Run `npm start`
- [ ] Open development build app (not Expo Go)
- [ ] Scan QR code
- [ ] Enjoy full capability! 🚀

---

## 🆘 Troubleshooting

### "APK won't install"
- Make sure emulator is running
- Check if "Install from unknown sources" is enabled
- Try `adb install` method

### "Can't find APK"
- Check EAS dashboard: https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds
- Look for "Finished" build
- Download the APK

### "Development build app won't connect"
- Make sure dev server is running: `npm start`
- Check that computer and emulator are on same network
- Try manually entering URL

---

**Build the development build for full capability!** 🚀

