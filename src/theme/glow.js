// src/theme/glow.js
import { useMemo } from 'react'
import useAdaptiveMotion from '../hooks/useAdaptiveMotion'

/**
 * Glow style function - accepts optional motionProfile
 */
export function glowStyle(theme, intensity = 1, motionProfile = null) {
  // Default motion profile if not provided
  const glowIntensity = motionProfile?.glowIntensity || 1

  return {
    shadowColor: theme.palette.glow,
    shadowOpacity: 0.2 * intensity * glowIntensity,
    shadowRadius: 10 * intensity * glowIntensity,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6 * intensity * glowIntensity,
  }
}

/**
 * Hook version that automatically gets motion profile from context
 */
export function useGlowStyle(theme, intensity = 1) {
  const { motionProfile } = useAdaptiveMotion()
  
  return useMemo(() => {
    return glowStyle(theme, intensity, motionProfile)
  }, [theme, intensity, motionProfile])
}

