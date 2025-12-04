import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useEffect, memo, useMemo } from 'react'
import { View, StyleSheet, Animated, Dimensions, Platform } from 'react-native'
import { Text } from 'react-native'

import { colors } from '../utils/typography'

const { width, height } = Dimensions.get('window')

// Optimized animation component
const AnimatedDestinationBackground = memo(() => {
  // Reduced number of destinations for better performance
  // Moved inside component to ensure colors is available
  const destinations = useMemo(
    () => [
      { name: 'Paris', x: 48, y: 25, color: colors.primary },
      { name: 'Tokyo', x: 85, y: 35, color: colors.primaryLight },
      { name: 'Bali', x: 78, y: 60, color: colors.primaryDark },
      { name: 'New York', x: 25, y: 30, color: colors.primary },
      { name: 'Dubai', x: 60, y: 45, color: colors.primaryLight },
    ],
    []
  )
  const pulseAnims = useRef(destinations.map(() => new Animated.Value(1))).current
  const floatAnims = useRef(destinations.map(() => new Animated.Value(0))).current
  const lineAnims = useRef(
    destinations.slice(0, 3).map(() => new Animated.Value(0))
  ).current

  useEffect(() => {
    // Use native driver for better performance
    destinations.forEach((_, index) => {
      // Pulse animation - slower and less frequent
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 500), // Stagger animations
          Animated.timing(pulseAnims[index], {
            toValue: 1.2,
            duration: 3000, // Slower animation
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnims[index], {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start()

      // Float animation - slower
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 400),
          Animated.timing(floatAnims[index], {
            toValue: 1,
            duration: 4000 + index * 500,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnims[index], {
            toValue: 0,
            duration: 4000 + index * 500,
            useNativeDriver: true,
          }),
        ])
      ).start()
    })

    // Lines animation - only if needed
    if (Platform.OS !== 'web') {
      lineAnims.forEach((lineAnim, index) => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(lineAnim, {
              toValue: 1,
              duration: 3000,
              useNativeDriver: false,
            }),
            Animated.timing(lineAnim, {
              toValue: 0,
              duration: 3000,
              useNativeDriver: false,
            }),
          ])
        ).start()
      })
    }
  }, [])

  const getYPosition = index => {
    return floatAnims[index].interpolate({
      inputRange: [0, 1],
      outputRange: [0, -12], // Reduced movement
    })
  }

  return (
    <View style={styles.container}>
      {/* Simplified gradient background */}
      <LinearGradient
        colors={[
          'rgba(20, 164, 108, 0.1)',
          'rgba(27, 184, 122, 0.15)',
          'rgba(20, 164, 108, 0.1)',
        ]}
        style={styles.gradient}
      />

      {/* Animated destination pins */}
      {destinations.map((dest, index) => {
        const scale = pulseAnims[index]
        const translateY = getYPosition(index)

        return (
          <Animated.View
            key={index}
            style={[
              styles.pinContainer,
              {
                left: `${dest.x}%`,
                top: `${dest.y}%`,
                transform: [{ scale }, { translateY }],
              },
            ]}
          >
            {/* Outer pulse ring - simplified */}
            <Animated.View
              style={[
                styles.pulseRing,
                {
                  transform: [{ scale: pulseAnims[index] }],
                  opacity: pulseAnims[index].interpolate({
                    inputRange: [1, 1.2],
                    outputRange: [0.2, 0],
                  }),
                },
              ]}
            />
            {/* Pin dot */}
            <View style={[styles.pin, { backgroundColor: dest.color }]}>
              <View style={styles.pinInner} />
            </View>
            {/* Destination label - only show on hover/focus for performance */}
            {Platform.OS === 'web' && (
              <View style={styles.labelContainer}>
                <View style={[styles.label, { backgroundColor: dest.color }]}>
                  <Ionicons name="location" size={12} color="#FFFFFF" />
                  <Text style={styles.labelText}>{dest.name}</Text>
                </View>
              </View>
            )}
          </Animated.View>
        )
      })}
    </View>
  )
})

AnimatedDestinationBackground.displayName = 'AnimatedDestinationBackground'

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
  pinContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
  },
  pin: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  pinInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  labelContainer: {
    position: 'absolute',
    top: 20,
    alignItems: 'center',
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  labelText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
})

export default AnimatedDestinationBackground
