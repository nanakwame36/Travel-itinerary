import AsyncStorage from '@react-native-async-storage/async-storage'
import { useState, useEffect } from 'react'
import { Platform } from 'react-native'

// Web fallback for localStorage
const getStorage = () => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    return {
      getItem: key => Promise.resolve(window.localStorage.getItem(key)),
      setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
      removeItem: key => Promise.resolve(window.localStorage.removeItem(key)),
      getAllKeys: () => Promise.resolve(Object.keys(window.localStorage)),
      multiRemove: keys => {
        keys.forEach(key => window.localStorage.removeItem(key))
        return Promise.resolve()
      },
    }
  }
  return AsyncStorage
}

const storage = getStorage()
const INTRO_PREFIX = 'intro_shown_'
const IS_DEV = __DEV__ || process.env.NODE_ENV === 'development'

/**
 * Hook to manage introduction modals
 * Tracks which introductions have been shown to the user
 * In production: Shows only once per screen
 * In development: Can be reset for testing
 */
export function useIntroduction(screenName) {
  const [hasSeenIntro, setHasSeenIntro] = useState(true) // Default to true to prevent flash
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkIntroduction = async () => {
      try {
        const key = `${INTRO_PREFIX}${screenName}`
        const value = await storage.getItem(key)
        // In production, respect the stored value
        // In development, you can force show by checking localStorage directly
        let forceShow = false
        if (IS_DEV && Platform.OS === 'web' && typeof window !== 'undefined') {
          const forceShowKey = `${INTRO_PREFIX}force_show_${screenName}`
          forceShow = window.localStorage.getItem(forceShowKey) === 'true'
        }
        setHasSeenIntro(forceShow ? false : value === 'true')
      } catch (error) {
        console.error('Error checking introduction status:', error)
        setHasSeenIntro(false) // Show intro on error
      } finally {
        setIsLoading(false)
      }
    }

    checkIntroduction()
  }, [screenName])

  const markAsSeen = async () => {
    try {
      const key = `${INTRO_PREFIX}${screenName}`
      await storage.setItem(key, 'true')
      // Clear force show flag if it exists
      if (IS_DEV) {
        await storage.removeItem(`${INTRO_PREFIX}force_show_${screenName}`)
      }
      setHasSeenIntro(true)
    } catch (error) {
      console.error('Error marking introduction as seen:', error)
    }
  }

  // Development helper: Reset introduction for this screen
  const resetIntro = async () => {
    if (IS_DEV) {
      try {
        const key = `${INTRO_PREFIX}${screenName}`
        await storage.removeItem(key)
        setHasSeenIntro(false)
        console.log(`[DEV] Reset introduction for ${screenName}`)
      } catch (error) {
        console.error('Error resetting introduction:', error)
      }
    }
  }

  return {
    hasSeenIntro,
    isLoading,
    markAsSeen,
    showIntro: !hasSeenIntro && !isLoading,
    resetIntro: IS_DEV ? resetIntro : undefined, // Only available in dev
  }
}

/**
 * Development helper: Reset all introductions
 * Call this from browser console: resetAllIntroductions()
 */
export const resetAllIntroductions = async () => {
  if (IS_DEV) {
    try {
      const keys = await storage.getAllKeys()
      const introKeys = keys.filter(key => key.startsWith(INTRO_PREFIX))
      if (introKeys.length > 0) {
        await storage.multiRemove(introKeys)
        console.log('[DEV] Reset all introductions:', introKeys)
        // Reload page to see changes
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.location.reload()
        }
      }
    } catch (error) {
      console.error('Error resetting all introductions:', error)
    }
  } else {
    console.warn('resetAllIntroductions is only available in development mode')
  }
}

// Expose to window for easy testing in browser console
if (IS_DEV && Platform.OS === 'web' && typeof window !== 'undefined') {
  window.resetAllIntroductions = resetAllIntroductions
  console.log(
    '💡 Dev helper: Use resetAllIntroductions() in console to test introductions'
  )
}
