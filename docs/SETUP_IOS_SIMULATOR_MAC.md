# Setting Up iOS Simulator on Mac

## ✅ You Have:
- ✅ Android Emulator (Windows) - Ready!
- ✅ Mac - Need iOS Simulator setup

## 📋 Step-by-Step: iOS Simulator Setup

### Step 1: Install Xcode

1. **Open Mac App Store**
2. **Search for "Xcode"**
3. **Click "Get" or "Install"**
4. **Wait for download** (it's large, ~10-15 GB, takes 30-60 min)
5. **Install when done**

**Note:** Xcode is free but requires Apple ID login.

### Step 2: Open Xcode

1. **Open Xcode** (from Applications or Spotlight)
2. **Accept license agreement** (if prompted)
3. **Wait for components to install** (may take a few minutes)

### Step 3: Install Command Line Tools

1. **Open Terminal on Mac**
2. **Run:**
   ```bash
   xcode-select --install
   ```
3. **Click "Install"** in the popup
4. **Wait for installation** (~5-10 minutes)

### Step 4: Verify iOS Simulator

1. **Open Xcode**
2. **Xcode > Open Developer Tool > Simulator**
3. **iOS Simulator should open**

Or from Terminal:
```bash
open -a Simulator
```

## 🚀 Running Your App on iOS Simulator

### Option 1: From Mac Terminal

1. **On your Mac**, navigate to project:
   ```bash
   cd /path/to/your/project
   ```

2. **Start Expo:**
   ```bash
   npm start
   ```

3. **Press 'i'** for iOS
   - Or scan QR code with Simulator

### Option 2: From Windows (Remote)

1. **On Windows**, start dev server:
   ```bash
   npm start
   ```

2. **On Mac**, open Simulator:
   ```bash
   open -a Simulator
   ```

3. **In Simulator**, open Safari
4. **Go to:** `exp://YOUR_IP:8081`
   - Or scan QR code from Windows terminal

### Option 3: Build with EAS (Recommended)

1. **On Windows**, build for iOS Simulator:
   ```bash
   # First, update eas.json for simulator
   eas build --profile development --platform ios
   ```

2. **On Mac**, download and run the build

## 📱 Testing on Both Platforms

### Android Emulator (Windows):
```bash
npm start
# Press 'a' for Android
```

### iOS Simulator (Mac):
```bash
# On Mac
npm start
# Press 'i' for iOS
```

### Web (Anywhere):
```bash
npm start -- --web
```

## 🎯 Quick Setup Commands (Mac)

After installing Xcode, run these in Terminal:

```bash
# Install command line tools
xcode-select --install

# Accept Xcode license
sudo xcodebuild -license accept

# Verify installation
xcodebuild -version

# Open Simulator
open -a Simulator
```

## ✅ Verification Checklist

- [ ] Xcode installed from App Store
- [ ] Xcode opened and license accepted
- [ ] Command line tools installed (`xcode-select --install`)
- [ ] iOS Simulator opens (`open -a Simulator`)
- [ ] Can run `npm start` on Mac
- [ ] Can press 'i' to launch on iOS Simulator

## 🆘 Troubleshooting

### "xcode-select: error: command line tools are already installed"
- ✅ Good! They're already installed
- Skip Step 3

### "Xcode license not accepted"
- Run: `sudo xcodebuild -license accept`
- Enter your Mac password

### "Simulator won't open"
- Make sure Xcode is fully installed
- Try: `xcodebuild -runFirstLaunch`
- Restart Mac if needed

### "Can't connect from Windows to Mac"
- Make sure Mac and Windows are on same network
- Check firewall on Mac
- Use tunnel mode: `npm start -- --tunnel`

## 🎉 Once Set Up

You'll be able to test on:
- ✅ **Android Emulator** (Windows)
- ✅ **iOS Simulator** (Mac)
- ✅ **Web** (Anywhere)
- ✅ **Physical devices** (Both platforms)

**Perfect setup for full cross-platform testing!** 🚀

