/**
 * Push Notification Service
 * Handles trip reminders, weather alerts, and itinerary updates
 */
import { Platform } from 'react-native'

// Platform-specific imports (web doesn't support notifications the same way)
// Use lazy loading to avoid bundle-time evaluation
let Notifications = null
let Device = null

function loadNotificationModules() {
  if (Platform.OS === 'web') {
    return // Don't load on web
  }

  if (!Notifications) {
    try {
      Notifications = require('expo-notifications')
    } catch (error) {
      console.warn('expo-notifications not available:', error)
    }
  }

  if (!Device) {
    try {
      Device = require('expo-device')
    } catch (error) {
      console.warn('expo-device not available:', error)
    }
  }
}

import { supabase } from './supabaseClient'

// Configure notification behavior (only on native platforms)
// This will be called when modules are loaded
function configureNotifications() {
  if (Platform.OS === 'web') return

  loadNotificationModules()

  if (Notifications) {
    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      })
    } catch (error) {
      console.warn('Could not configure notifications:', error)
    }
  }
}

// Configure on module load (only for native)
if (Platform.OS !== 'web') {
  // Delay to avoid bundle-time issues
  if (typeof window !== 'undefined') {
    setTimeout(configureNotifications, 100)
  }
}

/**
 * Initialize push notifications
 * Request permissions and register device token
 */
export async function initializeNotifications(userId) {
  try {
    // Web doesn't support push notifications the same way
    if (Platform.OS === 'web') {
      console.log('ℹ️ Web platform - using browser notifications API')
      // Request browser notification permission
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission()
      }
      return { success: true, platform: 'web' }
    }

    // Load modules if needed
    loadNotificationModules()

    // Check if device supports notifications (only warn, don't fail on emulators)
    if (!Device || !Device.isDevice) {
      console.warn(
        '⚠️ Push notifications only work on physical devices (emulator detected)'
      )
      // Don't return error - just warn, app should still work
      return { success: false, error: 'Not a physical device', warning: true }
    }

    // Request permissions
    if (!Notifications) {
      return { success: false, error: 'Notifications not available' }
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync()
    let finalStatus = existingStatus

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync()
      finalStatus = status
    }

    if (finalStatus !== 'granted') {
      console.warn('⚠️ Notification permissions not granted')
      return { success: false, error: 'Permissions not granted' }
    }

    // Get push token
    const token = await getPushToken()
    if (!token) {
      return { success: false, error: 'Failed to get push token' }
    }

    // Save token to database
    if (userId) {
      await saveDeviceToken(userId, token)
    }

    console.log('✅ Push notifications initialized')
    return { success: true, token }
  } catch (error) {
    console.error('Error initializing notifications:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Get push notification token
 */
async function getPushToken() {
  try {
    if (Platform.OS === 'web') {
      return null
    }

    loadNotificationModules()

    if (!Notifications) {
      console.warn('⚠️ expo-notifications module not available')
      return null
    }

    // Check if project ID is configured
    const projectId = process.env.EXPO_PUBLIC_PROJECT_ID
    if (!projectId || projectId === 'your-project-id') {
      console.warn(
        '⚠️ EXPO_PUBLIC_PROJECT_ID not configured - push notifications will not work'
      )
      console.warn(
        '💡 To enable push notifications, add EXPO_PUBLIC_PROJECT_ID to your .env file'
      )
      return null
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId: projectId,
    })

    return token.data
  } catch (error) {
    // Only log as warning, not error - this is expected in development/emulators
    if (error.message && error.message.includes('Device')) {
      console.warn(
        '⚠️ Push notifications only work on physical devices (emulator detected)'
      )
    } else {
      console.warn('⚠️ Could not get push token:', error.message || error)
      console.warn(
        '💡 This is normal if: running on emulator, project ID not set, or permissions not granted'
      )
    }
    return null
  }
}

/**
 * Save device token to database
 */
async function saveDeviceToken(userId, token) {
  try {
    const { error } = await supabase.from('user_devices').upsert(
      {
        user_id: userId,
        device_token: token,
        platform: Platform.OS,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,device_token',
      }
    )

    if (error) {
      console.error('Error saving device token:', error)
    }
  } catch (error) {
    console.error('Error saving device token:', error)
  }
}

/**
 * Schedule trip reminder notification
 */
export async function scheduleTripReminder(trip, reminderTime) {
  try {
    if (Platform.OS === 'web') {
      // Use browser notifications for web
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Trip Reminder', {
          body: `Your trip to ${trip.destination} starts ${reminderTime}`,
          icon: '/icon.png',
        })
      }
      return 'web-notification'
    }

    loadNotificationModules()

    if (!Notifications) {
      return null
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Trip Reminder',
        body: `Your trip to ${trip.destination} starts ${reminderTime}`,
        data: { tripId: trip.id, type: 'trip_reminder' },
        sound: true,
      },
      trigger: reminderTime, // Can be Date object or seconds
    })

    return notificationId
  } catch (error) {
    console.error('Error scheduling trip reminder:', error)
    return null
  }
}

/**
 * Schedule weather alert notification
 */
export async function scheduleWeatherAlert(destination, alert) {
  try {
    if (Platform.OS === 'web') {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Weather Alert', {
          body: `${alert.message} in ${destination}`,
          icon: '/icon.png',
        })
      }
      return 'web-notification'
    }

    loadNotificationModules()

    if (!Notifications) {
      return null
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Weather Alert',
        body: `${alert.message} in ${destination}`,
        data: { destination, type: 'weather_alert', ...alert },
        sound: true,
      },
      trigger: alert.time || null, // Immediate if no time specified
    })

    return notificationId
  } catch (error) {
    console.error('Error scheduling weather alert:', error)
    return null
  }
}

/**
 * Send itinerary update notification
 */
export async function sendItineraryUpdate(tripId, message) {
  try {
    if (Platform.OS === 'web') {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Itinerary Updated', {
          body: message,
          icon: '/icon.png',
        })
      }
      return
    }

    loadNotificationModules()

    if (!Notifications) {
      return
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Itinerary Updated',
        body: message,
        data: { tripId, type: 'itinerary_update' },
        sound: true,
      },
      trigger: null, // Immediate
    })
  } catch (error) {
    console.error('Error sending itinerary update:', error)
  }
}

/**
 * Cancel notification by ID
 */
export async function cancelNotification(notificationId) {
  try {
    if (Platform.OS === 'web') {
      return // Web notifications can't be cancelled
    }

    loadNotificationModules()

    if (!Notifications) {
      return
    }

    await Notifications.cancelScheduledNotificationAsync(notificationId)
  } catch (error) {
    console.error('Error canceling notification:', error)
  }
}

/**
 * Cancel all notifications
 */
export async function cancelAllNotifications() {
  try {
    if (Platform.OS === 'web') {
      return // Web notifications can't be cancelled
    }

    loadNotificationModules()

    if (!Notifications) {
      return
    }

    await Notifications.cancelAllScheduledNotificationsAsync()
  } catch (error) {
    console.error('Error canceling all notifications:', error)
  }
}

/**
 * Get all scheduled notifications
 */
export async function getScheduledNotifications() {
  try {
    if (Platform.OS === 'web') {
      return [] // Web doesn't support scheduled notifications
    }

    loadNotificationModules()

    if (!Notifications) {
      return []
    }

    return await Notifications.getAllScheduledNotificationsAsync()
  } catch (error) {
    console.error('Error getting scheduled notifications:', error)
    return []
  }
}

/**
 * Set up notification listeners
 */
export function setupNotificationListeners(navigation) {
  if (Platform.OS === 'web') {
    // Web uses browser Notification API
    return {
      foregroundSubscription: null,
      responseSubscription: null,
      remove: () => {},
    }
  }

  loadNotificationModules()

  if (!Notifications) {
    return {
      foregroundSubscription: null,
      responseSubscription: null,
      remove: () => {},
    }
  }

  // Handle notification received while app is in foreground
  const foregroundSubscription = Notifications.addNotificationReceivedListener(
    notification => {
      console.log('📬 Notification received:', notification)
      // Handle notification data
      const { data } = notification.request.content
      if (data.tripId && navigation) {
        // Navigate to trip if needed
        // navigation.navigate('Itinerary', { tripId: data.tripId });
      }
    }
  )

  // Handle notification tapped
  const responseSubscription = Notifications.addNotificationResponseReceivedListener(
    response => {
      console.log('👆 Notification tapped:', response)
      const { data } = response.notification.request.content
      if (data.tripId && navigation) {
        navigation.navigate('Itinerary', { tripId: data.tripId })
      }
    }
  )

  return {
    foregroundSubscription,
    responseSubscription,
    remove: () => {
      Notifications.removeNotificationSubscription(foregroundSubscription)
      Notifications.removeNotificationSubscription(responseSubscription)
    },
  }
}

export default {
  initializeNotifications,
  scheduleTripReminder,
  scheduleWeatherAlert,
  sendItineraryUpdate,
  cancelNotification,
  cancelAllNotifications,
  getScheduledNotifications,
  setupNotificationListeners,
}
