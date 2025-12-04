import React, { useEffect } from 'react'
import { View, StyleSheet, Dimensions, Platform } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated'
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler'

const SCREEN_HEIGHT = Dimensions.get('window').height

export default function AnimatedBottomSheet({ children, initial = 120, onClose }) {
  const translateY = useSharedValue(SCREEN_HEIGHT - initial)
  const startY = useSharedValue(0)

  useEffect(() => {
    translateY.value = withSpring(SCREEN_HEIGHT - initial, { damping: 20 })
  }, [initial])

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startY.value = translateY.value
    })
    .onUpdate(event => {
      const newY = startY.value + event.translationY
      // Prevent dragging above the initial position
      translateY.value = Math.max(SCREEN_HEIGHT - initial, newY)
    })
    .onEnd(event => {
      const threshold = SCREEN_HEIGHT * 0.3
      if (event.translationY > threshold) {
        // Close if dragged down significantly
        translateY.value = withSpring(SCREEN_HEIGHT, { damping: 20 })
        if (onClose) {
          runOnJS(onClose)()
        }
      } else {
        // Snap back to initial position
        translateY.value = withSpring(SCREEN_HEIGHT - initial, { damping: 20 })
      }
    })

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.sheet, sheetStyle]}>
        {/* Drag handle */}
        <View style={styles.handle} />
        {children}
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,15,15,0.88)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }),
    ...(Platform.OS === 'android' && {
      elevation: 10,
    }),
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    }),
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
})

