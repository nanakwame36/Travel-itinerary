import React from 'react'
import { View, Image, StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, interpolate } from 'react-native-reanimated'

import useAdaptiveMotion from '../hooks/useAdaptiveMotion'
import { getMotionProfile } from '../motion/motionProfiler'

export default function ParallaxHero({ scrollY, image, height = 260 }) {
  const { motionProfile } = useAdaptiveMotion()
  const motion = getMotionProfile()
  // Use motion profiler for performance-aware parallax
  const parallaxValue = motionProfile?.parallax || motion.parallaxFactor

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [-height, 0, height],
            [
              -height * parallaxValue,
              0,
              height * 0.3 * parallaxValue,
            ]
          ),
        },
      ],
    }
  })

  return (
    <Animated.View style={[styles.container, { height }, animatedStyle]}>
      <Image source={{ uri: image }} style={styles.image} />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
})

