# 🔐 Google OAuth Setup Guide

## Step 1: Create Google OAuth Credentials

### 1. Go to Google Cloud Console

- Visit: https://console.cloud.google.com/
- Sign in with your Google account

### 2. Create or Select a Project

- Click on project dropdown at the top
- Click "New Project" or select existing project
- Name it: "Travel Itinerary App" (or any name)
- Click "Create"

### 3. Enable Google+ API

- Go to: APIs & Services → Library
- Search for "Google+ API"
- Click "Enable"

### 4. Create OAuth 2.0 Credentials

**Go to: APIs & Services → Credentials**

1. Click "Create Credentials" → "OAuth client ID"

2. **If prompted, configure OAuth consent screen first:**
   - User Type: External (for testing) or Internal (for Google Workspace)
   - App name: "Travel Itinerary App"
   - User support email: Your email
   - Developer contact: Your email
   - Click "Save and Continue"
   - Scopes: Click "Save and Continue" (default is fine)
   - Test users: Add your email, click "Save and Continue"
   - Click "Back to Dashboard"

3. **Create OAuth Client ID:**
   - Application type: **Web application**
   - Name: "Travel Itinerary Web"
   - **Authorized redirect URIs:**
     ```
     https://eozkwdyjmawecwwbqsim.supabase.co/auth/v1/callback
     ```
   - Click "Create"
   - **Copy the Client ID** (you'll need this)
   - **Copy the Client Secret** (you'll need this)

4. **Create OAuth Client ID for Mobile (Optional but recommended):**
   - Application type: **iOS** (for iOS app)
     - Bundle ID: `com.travelitinerary` (or your app bundle ID)
   - Application type: **Android** (for Android app)
     - Package name: `com.travelitinerary` (or your app package)
     - SHA-1 certificate fingerprint: (get from your keystore)

## Step 2: Add to Supabase

### 1. Go to Supabase Dashboard

- Visit: https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim/auth/providers

### 2. Enable Google Provider

- Click on "Google" in the providers list
- Toggle "Enable Google provider" to **ON**

### 3. Add Client IDs

- **Client ID (for Web):** Paste your Web Client ID
- **Client Secret (for Web):** Paste your Web Client Secret

**For the "Client IDs" field (comma-separated):**

```
YOUR_WEB_CLIENT_ID,YOUR_IOS_CLIENT_ID,YOUR_ANDROID_CLIENT_ID
```

**Example:**

```
123456789-abc123def456.apps.googleusercontent.com,987654321-xyz789.apps.googleusercontent.com
```

**Note:**

- You can start with just the Web Client ID
- Add iOS/Android Client IDs later if needed
- Separate multiple IDs with commas (no spaces)

### 4. Save Settings

- Click "Save" at the bottom
- Wait for confirmation

## Step 3: Test Google Login

1. **Open your app**
2. **Click "Continue with Google" button**
3. **Should redirect to Google OAuth**
4. **Select your Google account**
5. **Approve permissions**
6. **Should redirect back to app**
7. **You should be logged in!**

## Troubleshooting

### "Redirect URI mismatch"

- Make sure redirect URI in Google Console exactly matches:
  ```
  https://eozkwdyjmawecwwbqsim.supabase.co/auth/v1/callback
  ```
- No trailing slashes
- Must be HTTPS

### "Invalid client"

- Double-check Client ID and Secret are correct
- Make sure you copied the full Client ID (not truncated)
- Try regenerating credentials if needed

### "OAuth consent screen not configured"

- Complete the OAuth consent screen setup first
- Add your email as a test user

### Multiple Client IDs

If you have multiple Client IDs (Web, iOS, Android):

- Add them all to the "Client IDs" field
- Separate with commas: `web_id,ios_id,android_id`
- Supabase will use the appropriate one based on platform

## Quick Reference

**Supabase Project:** eozkwdyjmawecwwbqsim  
**Redirect URI:** `https://eozkwdyjmawecwwbqsim.supabase.co/auth/v1/callback`  
**Dashboard:** https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim/auth/providers

## ✅ Checklist

- [ ] Created Google Cloud project
- [ ] Enabled Google+ API
- [ ] Configured OAuth consent screen
- [ ] Created Web OAuth Client ID
- [ ] Added redirect URI to Google Console
- [ ] Copied Client ID and Secret
- [ ] Enabled Google provider in Supabase
- [ ] Added Client ID to Supabase
- [ ] Added Client Secret to Supabase
- [ ] Saved Supabase settings
- [ ] Tested Google login in app
