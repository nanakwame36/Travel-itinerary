import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useEffect, memo, useMemo } from 'react'
import { View, StyleSheet, Animated, Dimensions } from 'react-native'
import { Easing } from 'react-native'

import { colors } from '../utils/typography'

const { width } = Dimensions.get('window')

// Optimized animation component
const AnimatedActivityBackground = memo(() => {
  // Reduced number of activities for better performance
  // Moved inside component to ensure colors is available
  const activityIcons = useMemo(
    () => [
      { name: 'restaurant', color: '#FF6B6B', x: 10, y: 15, size: 24 },
      { name: 'bicycle', color: colors.primaryLight, x: 80, y: 20, size: 28 },
      { name: 'camera', color: '#FFD166', x: 30, y: 40, size: 20 },
      { name: 'beer', color: colors.primaryDark, x: 60, y: 55, size: 26 },
      { name: 'musical-notes', color: '#FF99C8', x: 15, y: 70, size: 22 },
      { name: 'sunny', color: '#FFD166', x: 70, y: 80, size: 30 },
    ],
    []
  )

  // Reduced bubbles
  const splashBubbles = useMemo(
    () => [
      { id: 1, x: 5, y: 50, size: 100, colors: ['#FF6B6B', '#FF99C8'] },
      { id: 2, x: 70, y: 10, size: 120, colors: [colors.primaryLight, colors.primary] },
      { id: 3, x: 20, y: 80, size: 80, colors: ['#FFD166', '#FF99C8'] },
    ],
    []
  )
  const iconAnims = useRef(
    activityIcons.map(() => ({
      float: new Animated.Value(0),
      rotate: new Animated.Value(0),
      pulse: new Animated.Value(1),
    }))
  ).current

  const bubbleAnims = useRef(
    splashBubbles.map(() => ({
      float: new Animated.Value(0),
      pulse: new Animated.Value(1),
    }))
  ).current

  useEffect(() => {
    // Optimized animations with native driver
    iconAnims.forEach((anim, index) => {
      // Float animation - slower
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 300),
          Animated.timing(anim.float, {
            toValue: 1,
            duration: 5000 + index * 300,
            useNativeDriver: true,
          }),
          Animated.timing(anim.float, {
            toValue: 0,
            duration: 5000 + index * 300,
            useNativeDriver: true,
          }),
        ])
      ).start()

      // Rotate animation - slower
      Animated.loop(
        Animated.timing(anim.rotate, {
          toValue: 1,
          duration: 15000 + index * 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start()

      // Pulse animation - slower
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 200),
          Animated.timing(anim.pulse, {
            toValue: 1.15,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(anim.pulse, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start()
    })

    bubbleAnims.forEach((anim, index) => {
      // Float animation - slower
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 400),
          Animated.timing(anim.float, {
            toValue: 1,
            duration: 8000 + index * 500,
            useNativeDriver: true,
          }),
          Animated.timing(anim.float, {
            toValue: 0,
            duration: 8000 + index * 500,
            useNativeDriver: true,
          }),
        ])
      ).start()

      // Pulse animation - slower
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 300),
          Animated.timing(anim.pulse, {
            toValue: 1.03,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(anim.pulse, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start()
    })
  }, [])

  const getFloatY = anim =>
    anim.interpolate({ inputRange: [0, 1], outputRange: [0, -15] })
  const getRotate = anim =>
    anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          'rgba(255, 122, 69, 0.03)',
          'rgba(20, 164, 108, 0.03)',
          'rgba(255, 209, 102, 0.03)',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />

      {splashBubbles.map((bubble, index) => (
        <Animated.View
          key={bubble.id}
          style={[
            styles.bubble,
            {
              left: `${bubble.x}%`,
              top: `${bubble.y}%`,
              width: bubble.size,
              height: bubble.size,
              borderRadius: bubble.size / 2,
              transform: [
                { translateY: getFloatY(bubbleAnims[index].float) },
                { scale: bubbleAnims[index].pulse },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={bubble.colors.map(c => `${c}60`)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ))}

      {activityIcons.map((icon, index) => (
        <Animated.View
          key={icon.name}
          style={[
            styles.iconContainer,
            {
              left: `${icon.x}%`,
              top: `${icon.y}%`,
              transform: [
                { translateY: getFloatY(iconAnims[index].float) },
                { rotate: getRotate(iconAnims[index].rotate) },
                { scale: iconAnims[index].pulse },
              ],
            },
          ]}
        >
          <Ionicons name={icon.name} size={icon.size} color={icon.color} />
        </Animated.View>
      ))}
    </View>
  )
})

AnimatedActivityBackground.displayName = 'AnimatedActivityBackground'

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  iconContainer: {
    position: 'absolute',
    zIndex: 1,
  },
  bubble: {
    position: 'absolute',
    overflow: 'hidden',
    zIndex: 0,
    opacity: 0.5,
  },
})

export default AnimatedActivityBackground
