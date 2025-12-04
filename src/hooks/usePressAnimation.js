import { useSharedValue, withSpring } from 'react-native-reanimated'
import useAdaptiveMotion from './useAdaptiveMotion'

export default function usePressAnimation() {
  const { motionProfile } = useAdaptiveMotion()
  const scale = useSharedValue(1)
  // Ensure animSpeed is safe (not 0, not undefined) - minimum 0.1 to prevent division by zero
  const animSpeed = Math.max(0.1, motionProfile?.animationSpeed || 1)

  const onPressIn = () => {
    scale.value = withSpring(0.96, { damping: 15 / animSpeed })
  }

  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 12 / animSpeed })
  }

  return { scale, onPressIn, onPressOut }
}

