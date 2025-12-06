import React from 'react'
import Animated from 'react-native-reanimated'
import { Pressable, Text, StyleSheet } from 'react-native'

import { usePressSpring } from '../motion/usePressSpring'

export default function MagneticButton({ title, onPress, style }) {
  const { animatedStyle, pressIn, pressOut } = usePressSpring()

  return (
    <Animated.View style={[animatedStyle, styles.container]}>
      <Pressable
        style={[styles.button, style]}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress}
      >
        <Text style={styles.text}>{title}</Text>
      </Pressable>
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

