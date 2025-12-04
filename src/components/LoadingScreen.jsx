import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useEffect } from 'react'
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native'

import { typography, colors, spacing, borderRadius } from '../utils/typography'

import GradientText from './GradientText'

const { width, height } = Dimensions.get('window')

// Activity icons for loading animation
const activityIcons = [
  { name: 'airplane', color: colors.primary, delay: 0 },
  { name: 'restaurant', color: '#FF6B6B', delay: 100 },
  { name: 'bicycle', color: colors.primaryLight, delay: 200 },
  { name: 'camera', color: '#FFD166', delay: 300 },
  { name: 'beer', color: colors.primaryDark, delay: 400 },
  { name: 'musical-notes', color: '#FF99C8', delay: 500 },
  { name: 'sunny', color: '#FFD166', delay: 600 },
  { name: 'map', color: '#4A90E2', delay: 700 },
]

export default function LoadingScreen({ message = 'Loading your adventure...' }) {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.8)).current
  const iconAnims = useRef(
    activityIcons.map(() => ({
      rotate: new Animated.Value(0),
      scale: new Animated.Value(1),
      opacity: new Animated.Value(0.3),
    }))
  ).current
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // Fade in animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start()

    // Animate each icon with stagger
    iconAnims.forEach((anim, index) => {
      // Rotate animation
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(anim.rotate, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start()

      // Scale pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(anim.scale, {
            toValue: 1.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(anim.scale, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start()

      // Opacity fade animation
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(anim.opacity, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(anim.opacity, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start()
    })

    // Overall pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start()
  }, [])

  const getRotate = anim =>
    anim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    })

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#F9F9F9', '#FFFFFF', '#F9F9F9']}
        style={styles.background}
      />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Logo/Title */}
        <View style={styles.titleContainer}>
          <Animated.View
            style={[
              styles.logoContainer,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.logo}
            >
              <Ionicons name="airplane" size={40} color="#FFFFFF" />
            </LinearGradient>
          </Animated.View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Discover Your</Text>
            <GradientText
              colors={[colors.primary, colors.primaryLight, colors.primaryDark]}
              style={styles.titleGradient}
            >
              Adventure
            </GradientText>
          </View>
        </View>

        {/* Activity Icons Circle */}
        <View style={styles.iconsContainer}>
          {activityIcons.map((icon, index) => {
            const angle = (index * 360) / activityIcons.length
            const radius = 80
            const x = Math.cos((angle * Math.PI) / 180) * radius
            const y = Math.sin((angle * Math.PI) / 180) * radius

            return (
              <Animated.View
                key={icon.name}
                style={[
                  styles.iconWrapper,
                  {
                    transform: [
                      { translateX: x },
                      { translateY: y },
                      { rotate: getRotate(iconAnims[index].rotate) },
                      { scale: iconAnims[index].scale },
                    ],
                    opacity: iconAnims[index].opacity,
                  },
                ]}
              >
                <View style={[styles.iconContainer, { backgroundColor: icon.color }]}>
                  <Ionicons name={icon.name} size={24} color="#FFFFFF" />
                </View>
              </Animated.View>
            )
          })}
        </View>

        {/* Loading Message */}
        <View style={styles.messageContainer}>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.dotsContainer}>
            {[0, 1, 2].map(index => (
              <Animated.View
                key={index}
                style={[
                  styles.dot,
                  {
                    opacity: iconAnims[index].opacity,
                    transform: [{ scale: iconAnims[index].scale }],
                  },
                ]}
              />
            ))}
          </View>
        </View>

        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  transform: [{ scaleX: pulseAnim }],
                },
              ]}
            />
          </View>
        </View>
      </Animated.View>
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
    zIndex: 9999,
    backgroundColor: '#F9F9F9',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoContainer: {
    marginBottom: spacing.lg,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    fontWeight: '700',
  },
  titleGradient: {
    ...typography.h2,
    fontWeight: '700',
  },
  iconsContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
    position: 'relative',
  },
  iconWrapper: {
    position: 'absolute',
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  message: {
    ...typography.bodyLarge,
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  progressContainer: {
    width: 200,
    height: 4,
    backgroundColor: colors.border.light,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    transformOrigin: 'left',
  },
})
