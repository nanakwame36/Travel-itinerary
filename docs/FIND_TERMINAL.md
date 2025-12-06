# Finding Your Terminal / PowerShell Window

## 🔍 Where is Your Terminal?

### Option 1: Check Taskbar
1. Look at the bottom of your screen (taskbar)
2. Find the **PowerShell** or **Terminal** icon
3. Click it to bring the window forward

### Option 2: Check if Minimized
1. Look for a PowerShell window in your open windows
2. Press **Alt + Tab** to cycle through open windows
3. Look for PowerShell or Terminal

### Option 3: Open New Terminal
1. Press **Windows Key + X**
2. Select **"Windows PowerShell"** or **"Terminal"**
3. Navigate to your project:
   ```powershell
   cd "C:\Users\16466\OneDrive\Desktop\New folder"
   ```

## 📋 Check Build Status

### Option 1: Check EAS Dashboard
Go to: https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds

Look for:
- **Most recent build**
- **Status** (In Progress, Finished, Errored)
- **Type** (Physical Device or Simulator)

### Option 2: Check if Build is Running
If the build is running, you should see:
- Terminal showing build progress
- Upload progress
- Build logs

## 🚀 Restart Build (If Needed)

If you can't find the terminal or the build stopped:

1. **Open new PowerShell:**
   - Press Windows Key + X
   - Select "Windows PowerShell"

2. **Navigate to project:**
   ```powershell
   cd "C:\Users\16466\OneDrive\Desktop\New folder"
   ```

3. **Start build again:**
   ```powershell
   npm run build:dev:ios
   ```

4. **Answer prompts:**
   - Type `Y` for Apple account login
   - Enter credentials when asked

## 💡 Quick Check

**First, check the EAS dashboard to see if a build is already running:**
https://expo.dev/accounts/nanakwame93/projects/travel-itinerary-planner/builds

If you see a build "In Progress" - it's running! You don't need the terminal open.

If no build is running - open a new terminal and start it.

