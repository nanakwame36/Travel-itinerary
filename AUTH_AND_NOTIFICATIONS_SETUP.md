# 🔐 Authentication & 📱 Push Notifications Setup

## ✅ What's Been Implemented

### Authentication

1. **Email Login** ✅
   - Already implemented via Supabase
   - Email/password authentication
   - Session management with AsyncStorage

2. **Google OAuth** ✅
   - Added `signInWithGoogle()` to AuthContext
   - OAuth button added to LoginScreen
   - Uses Supabase OAuth integration

3. **Apple OAuth** ✅
   - Added `signInWithApple()` to AuthContext
   - iOS-only (as required)
   - OAuth button added to LoginScreen (iOS only)

4. **Secure Sessions** ✅
   - Sessions stored in AsyncStorage
   - Auto-sync across app restarts
   - Token refresh handled by Supabase

5. **Device Sync** ✅
   - Device tokens stored in `user_devices` table
   - Platform tracking (iOS, Android, Web)
   - Last active timestamp

### Push Notifications

1. **Notification Service** ✅
   - `src/services/notificationService.js` created
   - Expo Notifications integration
   - Device token management

2. **Notification Types** ✅
   - Trip reminders
   - Weather alerts
   - Itinerary updates
   - Booking alerts (ready for implementation)

3. **Platform Support** ✅
   - iOS (APNs via Expo)
   - Android (FCM via Expo)
   - Web (browser notifications)

---

## 🚀 Setup Instructions

### 1. Supabase OAuth Configuration

#### Google OAuth Setup:

1. **Go to Supabase Dashboard:**
   - https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim/auth/providers

2. **Enable Google Provider:**
   - Click on "Google" provider
   - Toggle "Enable Google provider" ON

3. **Get Google OAuth Credentials:**
   - Go to: https://console.cloud.google.com/apis/credentials
   - Create OAuth 2.0 Client ID
   - Add authorized redirect URI:
     - Web: `https://eozkwdyjmawecwwbqsim.supabase.co/auth/v1/callback`
     - Mobile: `com.travelitinerary://auth/callback`

4. **Add Credentials to Supabase:**
   - Copy Client ID and Client Secret
   - Paste into Supabase Google provider settings
   - Save

#### Apple OAuth Setup (iOS only):

1. **Go to Apple Developer:**
   - https://developer.apple.com/account/resources/identifiers/list

2. **Create Service ID:**
   - Create new Service ID
   - Enable "Sign in with Apple"
   - Add redirect URI: `com.travelitinerary://auth/callback`

3. **Create Key:**
   - Create new Key
   - Enable "Sign in with Apple"
   - Download .p8 key file

4. **Add to Supabase:**
   - Go to Supabase → Authentication → Providers → Apple
   - Enable Apple provider
   - Add Service ID, Team ID, Key ID
   - Upload .p8 key file
   - Save

### 2. Install Push Notification Dependencies

```bash
npx expo install expo-notifications expo-device
```

### 3. Configure Expo Project

Add to `app.json` or `app.config.js`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#4A90E2",
          "sounds": ["./assets/notification-sound.wav"]
        }
      ]
    ],
    "ios": {
      "usesAppleSignIn": true
    }
  }
}
```

### 4. Database Setup

Run the additional schema:

```sql
-- Copy and run in Supabase SQL Editor
-- File: backend/db/schema_additions.sql
```

This creates:

- `user_devices` table (for device tokens)
- `notifications` table (for tracking sent notifications)
- RLS policies for security

### 5. Initialize Notifications in App

Add to `App.js`:

```javascript
import { useEffect } from 'react'
import {
  initializeNotifications,
  setupNotificationListeners,
} from './src/services/notificationService'
import { useAuth } from './src/context/AuthContext'

function AppContent() {
  const { user } = useAuth()

  useEffect(() => {
    // Initialize notifications when user logs in
    if (user) {
      initializeNotifications(user.id)
    }
  }, [user])

  useEffect(() => {
    // Setup notification listeners
    const listeners = setupNotificationListeners(navigation)
    return () => listeners.remove()
  }, [])

  // ... rest of app
}
```

---

## 📱 Push Notification Usage

### Schedule Trip Reminder

```javascript
import { scheduleTripReminder } from '../services/notificationService'

// Remind user 1 day before trip
const reminderTime = new Date(trip.startDate)
reminderTime.setDate(reminderTime.getDate() - 1)

await scheduleTripReminder(trip, reminderTime)
```

### Send Weather Alert

```javascript
import { scheduleWeatherAlert } from '../services/notificationService'

await scheduleWeatherAlert('Paris', {
  message: 'Heavy rain expected tomorrow',
  time: new Date('2025-12-01T08:00:00'),
})
```

### Send Itinerary Update

```javascript
import { sendItineraryUpdate } from '../services/notificationService'

await sendItineraryUpdate(tripId, 'Your itinerary has been updated with new activities')
```

---

## 🔧 Backend Notification Endpoints (Optional)

You can create backend endpoints to send notifications:

```javascript
// backend/routes/notifications.js
router.post('/send', async (req, res) => {
  const { userId, type, title, body, data } = req.body

  // Get user's device tokens
  const devices = await getDeviceTokens(userId)

  // Send to each device
  for (const device of devices) {
    await sendPushNotification(device.token, {
      title,
      body,
      data,
    })
  }

  res.json({ success: true })
})
```

---

## ✅ Testing

### Test Google Login:

1. Click "Continue with Google" button
2. Should redirect to Google OAuth
3. After approval, redirects back to app
4. User should be logged in

### Test Apple Login (iOS only):

1. Click "Continue with Apple" button
2. Should show Apple Sign In modal
3. After approval, user logged in

### Test Push Notifications:

1. Grant notification permissions
2. Schedule a test notification
3. Check device receives notification
4. Verify notification data is correct

---

## 📝 Environment Variables

Add to `.env`:

```env
# Expo Project ID (for push notifications)
EXPO_PUBLIC_PROJECT_ID=your-expo-project-id

# Get from: expo whoami
# Or: npx expo config --type public | grep projectId
```

---

## 🎯 Features

### Authentication:

- ✅ Email/Password login
- ✅ Google OAuth login
- ✅ Apple OAuth login (iOS)
- ✅ Secure session management
- ✅ Auto-sync across devices
- ✅ Token refresh

### Push Notifications:

- ✅ Trip reminders
- ✅ Weather alerts
- ✅ Itinerary updates
- ✅ Booking alerts (ready)
- ✅ Re-routing notifications (ready)
- ✅ Cross-platform (iOS, Android, Web)

---

## 🚨 Important Notes

1. **OAuth Redirect URIs:**
   - Must match exactly in Google/Apple console
   - Must match in Supabase settings
   - Mobile: Use deep link format

2. **Push Notifications:**
   - Only work on physical devices (not simulators)
   - Require proper permissions
   - Need Expo project ID configured

3. **Device Sync:**
   - Tokens stored in database
   - Multiple devices per user supported
   - Auto-updates on app launch

---

## ✅ Status

- ✅ Email authentication
- ✅ Google OAuth (needs Supabase config)
- ✅ Apple OAuth (needs Supabase config)
- ✅ Push notification service
- ✅ Device token management
- ✅ Notification scheduling
- ⏳ Backend notification endpoints (optional)

---

## 🔗 Resources

- [Supabase OAuth Docs](https://supabase.com/docs/guides/auth/social-login)
- [Expo Notifications Docs](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Google OAuth Setup](https://console.cloud.google.com/)
- [Apple Sign In Setup](https://developer.apple.com/sign-in-with-apple/)
