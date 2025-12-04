import React from 'react'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { TouchableOpacity, Text, StyleSheet } from 'react-native'

import usePressAnimation from '../hooks/usePressAnimation'

export default function MagneticButton({ title, onPress, style }) {
  const { scale, onPressIn, onPressOut } = usePressAnimation()

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Animated.View style={[animatedStyle, styles.container]}>
      <TouchableOpacity
        style={[styles.button, style]}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={styles.text}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
    fontWeight: '600',
    color: '#FFF',
    fontSize: 16,
  },
})

