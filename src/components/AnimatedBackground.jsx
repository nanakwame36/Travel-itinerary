import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef } from 'react'
import { View, StyleSheet, Dimensions, Platform, Animated } from 'react-native'

const { width, height } = Dimensions.get('window')

/**
 * Innovative Animated Background
 * Dynamic gradient mesh with floating particles effect
 * Uses React Native's built-in Animated API
 */
export default function AnimatedBackground() {
  // Animated values for gradient movement
  const gradientX = useRef(new Animated.Value(0)).current
  const gradientY = useRef(new Animated.Value(0)).current
  const particle1X = useRef(new Animated.Value(0)).current
  const particle1Y = useRef(new Animated.Value(0)).current
  const particle2X = useRef(new Animated.Value(0)).current
  const particle2Y = useRef(new Animated.Value(0)).current
  const particle3X = useRef(new Animated.Value(0)).current
  const particle3Y = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // On web, native driver is not supported for transforms
    const useNativeDriver = Platform.OS !== 'web'

    // Animate gradient position
    Animated.loop(
      Animated.sequence([
        Animated.timing(gradientX, {
          toValue: 1,
          duration: 20000,
          useNativeDriver,
        }),
        Animated.timing(gradientX, {
          toValue: 0,
          duration: 20000,
          useNativeDriver,
        }),
      ])
    ).start()

    Animated.loop(
      Animated.sequence([
        Animated.timing(gradientY, {
          toValue: 1,
          duration: 15000,
          useNativeDriver,
        }),
        Animated.timing(gradientY, {
          toValue: 0,
          duration: 15000,
          useNativeDriver,
        }),
      ])
    ).start()

    // Animate floating particles
    const animateParticle = (xAnim, yAnim, duration) => {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(xAnim, {
              toValue: 1,
              duration: duration,
              useNativeDriver,
            }),
            Animated.timing(xAnim, {
              toValue: 0,
              duration: duration,
              useNativeDriver,
            }),
          ]),
          Animated.sequence([
            Animated.timing(yAnim, {
              toValue: 1,
              duration: duration * 0.8,
              useNativeDriver,
            }),
            Animated.timing(yAnim, {
              toValue: 0,
              duration: duration * 0.8,
              useNativeDriver,
            }),
          ]),
        ])
      ).start()
    }

    animateParticle(particle1X, particle1Y, 8000)
    animateParticle(particle2X, particle2Y, 12000)
    animateParticle(particle3X, particle3Y, 10000)
  }, [])

  // Interpolate values for gradient
  const gradientTranslateX = gradientX.interpolate({
    inputRange: [0, 1],
    outputRange: [-100, 100],
  })

  const gradientTranslateY = gradientY.interpolate({
    inputRange: [0, 1],
    outputRange: [-50, 50],
  })

  // Interpolate values for particles
  const particle1TranslateX = particle1X.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.3],
  })

  const particle1TranslateY = particle1Y.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * 0.2],
  })

  const particle2TranslateX = particle2X.interpolate({
    inputRange: [0, 1],
    outputRange: [width * 0.5, width * 0.2],
  })

  const particle2TranslateY = particle2Y.interpolate({
    inputRange: [0, 1],
    outputRange: [height * 0.3, height * 0.1],
  })

  const particle3TranslateX = particle3X.interpolate({
    inputRange: [0, 1],
    outputRange: [width * 0.8, width * 0.6],
  })

  const particle3TranslateY = particle3Y.interpolate({
    inputRange: [0, 1],
    outputRange: [height * 0.1, height * 0.4],
  })

  return (
    <View style={styles.container}>
      {/* Base gradient background */}
      <LinearGradient
        colors={['#F8F9FA', '#FFFFFF', '#F0F4F8', '#FFFFFF', '#F8F9FA']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.baseGradient}
      />

      {/* Animated gradient overlay */}
      <Animated.View
        style={[
          styles.animatedGradient,
          {
            transform: [
              { translateX: gradientTranslateX },
              { translateY: gradientTranslateY },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(20, 164, 108, 0.08)',
            'rgba(26, 184, 122, 0.05)',
            'rgba(20, 164, 108, 0.08)',
            'transparent',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientOverlay}
        />
      </Animated.View>

      {/* Floating particles */}
      <Animated.View
        style={[
          styles.particle,
          styles.particle1,
          {
            transform: [
              { translateX: particle1TranslateX },
              { translateY: particle1TranslateY },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(20, 164, 108, 0.15)', 'rgba(20, 164, 108, 0.05)']}
          style={styles.particleGradient}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.particle,
          styles.particle2,
          {
            transform: [
              { translateX: particle2TranslateX },
              { translateY: particle2TranslateY },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(26, 184, 122, 0.12)', 'rgba(26, 184, 122, 0.03)']}
          style={styles.particleGradient}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.particle,
          styles.particle3,
          {
            transform: [
              { translateX: particle3TranslateX },
              { translateY: particle3TranslateY },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(20, 164, 108, 0.1)', 'rgba(20, 164, 108, 0.02)']}
          style={styles.particleGradient}
        />
      </Animated.View>

      {/* Subtle mesh pattern overlay (web only) */}
      {Platform.OS === 'web' && (
        <View
          style={styles.meshPattern}
          {...{
            dangerouslySetInnerHTML: {
              __html: `
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="mesh" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                      <circle cx="50" cy="50" r="1" fill="rgba(20, 164, 108, 0.03)"/>
                      <path d="M0,50 Q50,0 100,50" stroke="rgba(20, 164, 108, 0.02)" fill="none" stroke-width="0.5"/>
                      <path d="M50,0 Q100,50 50,100" stroke="rgba(20, 164, 108, 0.02)" fill="none" stroke-width="0.5"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#mesh)"/>
                </svg>
              `,
            },
          }}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  baseGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  animatedGradient: {
    position: 'absolute',
    top: -200,
    left: -200,
    width: width * 1.5,
    height: height * 1.5,
  },
  gradientOverlay: {
    width: '100%',
    height: '100%',
  },
  particle: {
    position: 'absolute',
    borderRadius: 200,
  },
  particle1: {
    width: 300,
    height: 300,
    top: '10%',
    left: '5%',
  },
  particle2: {
    width: 400,
    height: 400,
    top: '20%',
    left: '60%',
  },
  particle3: {
    width: 250,
    height: 250,
    top: '5%',
    left: '70%',
  },
  particleGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 200,
  },
  meshPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.4,
    pointerEvents: 'none',
  },
})
