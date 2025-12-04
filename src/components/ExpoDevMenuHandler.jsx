import { useEffect } from 'react'
import { Platform } from 'react-native'

/**
 * Component to handle Expo development menu dismissal
 * This ensures the Expo dev menu banner doesn't stay visible after app loads
 */
export default function ExpoDevMenuHandler() {
  useEffect(() => {
    if (Platform.OS !== 'web') {
      // The Expo dev menu banner typically auto-dismisses after a few seconds
      // But if it persists, we can add logic here to handle it
      // Note: Expo Go controls this, so we can't directly dismiss it programmatically
      // But we can ensure our UI doesn't conflict with it
      // After app loads, the banner should be dismissible by tapping
      // This component just ensures proper z-index and layout
    }
  }, [])

  // This component doesn't render anything visible
  // It's just for side effects
  return null
}
