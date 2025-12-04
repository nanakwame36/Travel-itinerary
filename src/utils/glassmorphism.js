import { Platform, StyleSheet } from 'react-native'

/**
 * Glassmorphism style utility
 * Creates a frosted glass effect with backdrop blur
 */
export function glassmorphismStyle(theme, intensity = 0.08) {
  return {
    backgroundColor: `rgba(255, 255, 255, ${intensity})`,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }),
    ...(Platform.OS === 'android' && {
      elevation: 2,
    }),
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    }),
  }
}

/**
 * Dark glassmorphism variant
 */
export function darkGlassmorphismStyle(intensity = 0.15) {
  return {
    backgroundColor: `rgba(15, 15, 15, ${intensity})`,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }),
  }
}

