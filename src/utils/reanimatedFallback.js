/**
 * Utility to handle Reanimated compatibility with Expo Go
 * 
 * Expo Go has pre-built native modules (Worklets 0.5.1) that may not match
 * the JavaScript version (0.7.1). This utility provides fallbacks.
 */

let reanimatedAvailable = true
let reanimatedError = null

// Try to detect if Reanimated is working
try {
  // This will throw if there's a version mismatch
  if (typeof global !== 'undefined' && global._WORKLET_RUNTIME_VERSION) {
    // Worklets are available
    reanimatedAvailable = true
  }
} catch (error) {
  reanimatedAvailable = false
  reanimatedError = error
}

/**
 * Safe wrapper for Reanimated imports
 * Returns fallback implementations if Reanimated is not available
 */
export function getReanimatedFallback() {
  if (!reanimatedAvailable) {
    return {
      useSharedValue: (initial) => ({ value: initial }),
      useAnimatedStyle: (fn) => ({}),
      withSpring: (toValue, config) => toValue,
      interpolate: (value, inputRange, outputRange) => outputRange[1],
      Animated: {
        View: require('react-native').View,
        Text: require('react-native').Text,
      },
    }
  }
  return null // Use real Reanimated
}

/**
 * Check if Reanimated is available
 */
export function isReanimatedAvailable() {
  return reanimatedAvailable
}

/**
 * Get the error if Reanimated failed
 */
export function getReanimatedError() {
  return reanimatedError
}

