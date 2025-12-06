# 📱 Installing App on Physical Android Device

## Option 1: Development Build (Recommended) ✅

**Best for:** Full features, all animations work perfectly

### Step 1: Build the APK

```bash
npm run build:dev:android
```

**What happens:**
- Builds in cloud (~15-20 minutes)
- Creates APK file
- You'll get a download link

### Step 2: Download APK

1. **Check your terminal** for the build link, or go to:
   - https://expo.dev/accounts/[your-account]/projects/travel-itinerary-planner/builds

2. **Download the APK file** to your computer

### Step 3: Transfer to Android Device

**Method A: USB Transfer**
1. Connect your Android device to computer via USB
2. Enable "File Transfer" mode on device
3. Copy APK file to device's Downloads folder

**Method B: Email/Cloud**
1. Email the APK to yourself
2. Open email on Android device
3. Download APK from email

**Method C: ADB (if you have it set up)**
```bash
adb install path/to/your-app.apk
```

### Step 4: Install on Device

1. **On your Android device:**
   - Go to **Settings** > **Security** (or **Apps**)
   - Enable **"Install from unknown sources"** or **"Allow from this source"**

2. **Open the APK file** you downloaded
   - Tap on it in Downloads or File Manager
   - Tap **"Install"**
   - Wait for installation to complete

3. **Open the app** - You should see "Expo Dev Client" or your app name

### Step 5: Connect to Dev Server

1. **Make sure your computer and phone are on the same WiFi network**

2. **Start the dev server on your computer:**
   ```bash
   npm start
   ```

3. **On your Android device:**
   - Open the development build app you just installed
   - Scan the QR code shown in terminal
   - OR manually enter the URL (shown in terminal)

4. **Your app will load!** 🎉

---

## Option 2: Expo Go (Quick Test - Limited) ⚠️

**Best for:** Quick testing, but limited features

### Step 1: Install Expo Go

1. **On your Android device:**
   - Open **Google Play Store**
   - Search for **"Expo Go"**
   - Install it

### Step 2: Connect to Dev Server

1. **Make sure your computer and phone are on the same WiFi network**

2. **Start the dev server on your computer:**
   ```bash
   npm start
   ```

3. **On your Android device:**
   - Open **Expo Go** app
   - Tap **"Scan QR code"**
   - Scan the QR code shown in terminal
   - OR manually enter the URL

4. **Your app will load!** (but with limited features)

**Limitations:**
- ⚠️ Some animations may not work
- ⚠️ Some native features may be limited
- ✅ But works immediately, no build needed

---

## 🔧 Troubleshooting

### "Can't connect to dev server"

1. **Check WiFi:** Make sure computer and phone are on same network
2. **Check firewall:** Windows Firewall might be blocking port 19000
3. **Try tunnel mode:**
   ```bash
   npm start -- --tunnel
   ```

### "Install blocked" or "Unknown sources"

1. Go to **Settings** > **Security**
2. Enable **"Install from unknown sources"**
3. Or enable **"Allow from this source"** for your file manager

### App crashes on launch

1. Make sure you installed the **development build** (not Expo Go)
2. Check that your Android version is compatible (Android 6+)
3. Try uninstalling and reinstalling

### Can't find the build link

1. Check your terminal output
2. Go to https://expo.dev and check your builds
3. Check your email for build notifications

---

## 🎯 Recommended: Use Development Build

**For the best experience, use Option 1 (Development Build):**
- ✅ Full features work
- ✅ All animations work
- ✅ No limitations
- ✅ Production-ready setup

**Use Option 2 (Expo Go) only if:**
- You need to test quickly
- You don't need full features
- You're okay with limitations

