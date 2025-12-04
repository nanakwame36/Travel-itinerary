import { useAnimatedStyle, interpolate } from 'react-native-reanimated'

/**
 * Creates a fade animation style based on scroll position
 * @param {SharedValue} scrollY - The scroll Y position shared value
 * @param {number} fadeStart - Scroll position where fade starts (default: 0)
 * @param {number} fadeEnd - Scroll position where fade ends (default: 60)
 * @param {number} startOpacity - Starting opacity (default: 1)
 * @param {number} endOpacity - Ending opacity (default: 0.3)
 */
export function useScrollFade(
  scrollY,
  fadeStart = 0,
  fadeEnd = 60,
  startOpacity = 1,
  endOpacity = 0.3
) {
  return useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [fadeStart, fadeEnd], [startOpacity, endOpacity], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  }))
}

/**
 * Creates a shrink animation style based on scroll position
 * @param {SharedValue} scrollY - The scroll Y position shared value
 * @param {number} shrinkStart - Scroll position where shrink starts (default: 0)
 * @param {number} shrinkEnd - Scroll position where shrink ends (default: 100)
 * @param {number} startScale - Starting scale (default: 1)
 * @param {number} endScale - Ending scale (default: 0.95)
 */
export function useScrollShrink(
  scrollY,
  shrinkStart = 0,
  shrinkEnd = 100,
  startScale = 1,
  endScale = 0.95
) {
  return useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          scrollY.value,
          [shrinkStart, shrinkEnd],
          [startScale, endScale],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        ),
      },
    ],
  }))
}

