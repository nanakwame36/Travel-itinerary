# A13 Part 7.1 - Integration Examples

## 🎨 UI Integration Examples

### Example 1: Theme-Based Background

```jsx
import useAdaptiveMotion from '../hooks/useAdaptiveMotion'

function HomeScreen() {
  const motion = useAdaptiveMotion()
  const backgroundColor = motion.adaptive.themeColors.backgroundColor

  return (
    <View style={{ backgroundColor, flex: 1 }}>
      {/* Your content */}
    </View>
  )
}
```

### Example 2: Animation Speed Adjustment

```jsx
import useAdaptiveMotion from '../hooks/useAdaptiveMotion'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

function AnimatedCard() {
  const motion = useAdaptiveMotion()
  const speed = motion.adaptive.animationSpeed

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(1, {
      duration: 250 * speed, // Adaptive duration
    }),
    transform: [
      { translateY: withTiming(0, { duration: 300 * speed }) }
    ]
  }))

  return <Animated.View style={animatedStyle}>...</Animated.View>
}
```

### Example 3: Battery-Aware UI

```jsx
import useAdaptiveMotion from '../hooks/useAdaptiveMotion'

function TripCard() {
  const motion = useAdaptiveMotion()
  const { battery, themeColors } = motion.adaptive

  return (
    <View style={{
      backgroundColor: battery < 20 
        ? themeColors.backgroundColor 
        : '#FFFFFF',
      opacity: battery < 20 ? 0.9 : 1,
    }}>
      {battery < 20 && (
        <Text style={{ color: '#FF4444' }}>
          Low Battery - Reduced Animations
        </Text>
      )}
      {/* Card content */}
    </View>
  )
}
```

### Example 4: Travel Mode Detection

```jsx
import useAdaptiveMotion from '../hooks/useAdaptiveMotion'

function ItineraryScreen() {
  const motion = useAdaptiveMotion()
  const { engagementMode, speed } = motion.adaptive

  // Show travel indicator
  if (engagementMode === 'traveling') {
    return (
      <View>
        <Text>Traveling at {speed.toFixed(1)} km/h</Text>
        <Text>Animations optimized for travel</Text>
        {/* Itinerary content */}
      </View>
    )
  }

  return <View>{/* Normal content */}</View>
}
```

### Example 5: Complete Integration

```jsx
import useAdaptiveMotion from '../hooks/useAdaptiveMotion'
import { getMotionProfile } from '../motion/motionProfiler'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

function AdaptiveScreen() {
  const motion = useAdaptiveMotion()
  const deviceProfile = getMotionProfile()
  const adaptive = motion.adaptive

  // Combine device profile with adaptive state
  const finalSpeed = deviceProfile.durationFactor * adaptive.animationSpeed
  const backgroundColor = adaptive.themeColors.backgroundColor

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(1, { duration: 250 * finalSpeed }),
  }))

  return (
    <View style={{ backgroundColor, flex: 1 }}>
      <Animated.View style={animatedStyle}>
        {/* Content with adaptive animations */}
      </Animated.View>
    </View>
  )
}
```

## 🔧 Component Integration Checklist

- [ ] Import `useAdaptiveMotion` hook
- [ ] Use `adaptive.themeColors` for backgrounds
- [ ] Apply `adaptive.animationSpeed` to animations
- [ ] Check `adaptive.battery` for low battery warnings
- [ ] Use `adaptive.engagementMode` for UI adjustments
- [ ] Combine with `motionProfiler` for device-aware performance

## 📱 Platform Considerations

### iOS
- ✅ Battery monitoring works
- ✅ Location tracking works
- ✅ All features available

### Android
- ✅ Battery monitoring works
- ✅ Location tracking works
- ✅ All features available

### Web
- ⚠️ Battery API not available (falls back gracefully)
- ⚠️ Location tracking requires user permission
- ✅ Time-based themes work
- ✅ Session tracking works

