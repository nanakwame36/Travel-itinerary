# Where to Enter Apple ID Credentials

## 📍 Location: Your Terminal (PowerShell)

**Enter credentials in the SAME terminal window where you ran:**
```bash
npm run build:dev:ios
```

## 📋 Step-by-Step

### 1. Look at Your Terminal

You should see prompts like:
```
? Do you want to log in to your Apple account? » (Y/n) y
? Apple ID: 
```

### 2. Enter Apple ID Email

When you see:
```
? Apple ID: 
```

**Type your Apple ID email** (e.g., `yourname@icloud.com` or `yourname@apple.com`)
- Type it in the terminal
- Press **Enter**

### 3. Enter Password

When you see:
```
? Password: 
```

**Type your Apple ID password**
- Type it in the terminal (it will be hidden - you won't see what you type)
- Press **Enter**

### 4. Enter 2FA Code (If Enabled)

If you have 2FA enabled, you'll see:
```
? Verification code: 
```

**Enter the 6-digit code** from your iPhone/iPad
- Check your device for the verification code
- Type it in the terminal
- Press **Enter**

## ⚠️ Important Notes

- **Type directly in the terminal** - don't copy/paste passwords (security)
- **Password is hidden** - you won't see characters as you type (this is normal)
- **Press Enter** after each entry
- **Don't close the terminal** - the build is running there

## 🔍 How to Know It's Working

After entering credentials, you'll see:
```
✔ Successfully authenticated with Apple
✔ Generated development certificate
✔ Created provisioning profile
...
```

Then the build will continue automatically.

## 🆘 If You Don't See Prompts

If the terminal seems stuck:

1. **Check if it's waiting for input:**
   - Look for a `?` or `:` at the end of the last line
   - The cursor should be blinking

2. **Try pressing Enter:**
   - Sometimes the prompt is there but not visible

3. **Check for errors:**
   - Look for red error messages
   - Check if the build process stopped

4. **Restart if needed:**
   - Press `Ctrl+C` to cancel
   - Run `npm run build:dev:ios` again

## ✅ Success

Once credentials are accepted, the build will:
- Generate certificates automatically
- Upload your code
- Build the iOS app
- Give you a download link

**Just follow the prompts in your terminal!** 🚀

