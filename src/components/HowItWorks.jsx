import { Ionicons } from '@expo/vector-icons'
import React, { useRef, useEffect } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'

import { typography, colors, spacing } from '../utils/typography'

import GradientText from './GradientText'

const steps = [
  {
    id: 1,
    icon: 'location-outline',
    title: 'Tell us your destination',
    description:
      'Search and select where you want to go, or let AI suggest the perfect place for you.',
  },
  {
    id: 2,
    icon: 'sparkles',
    title: 'AI builds your trip instantly',
    description:
      'Our AI creates a personalized itinerary with activities, restaurants, and hidden gems.',
  },
  {
    id: 3,
    icon: 'create-outline',
    title: 'Customize & enjoy',
    description:
      'Edit, add, or remove activities. Then save and share your perfect trip plan.',
  },
]

export default function HowItWorks() {
  const fadeAnims = useRef(steps.map(() => new Animated.Value(0))).current
  const bounceAnims = useRef(steps.map(() => new Animated.Value(0))).current

  useEffect(() => {
    // Staggered fade-in and bounce animations
    const animations = steps.map((_, index) => {
      return Animated.parallel([
        Animated.timing(fadeAnims[index], {
          toValue: 1,
          duration: 600,
          delay: index * 200,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(index * 200),
          Animated.spring(bounceAnims[index], {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]),
      ])
    })

    Animated.parallel(animations).start()
  }, [])

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>How It</Text>
          <GradientText
            colors={[colors.primary, colors.primaryLight, colors.primaryDark]}
            style={styles.titleGradient}
          >
            Works
          </GradientText>
        </View>
        <Text style={styles.subtitle}>Plan your perfect trip in three simple steps</Text>
      </View>
      <View style={styles.stepsContainer}>
        {steps.map((step, index) => {
          const scale = bounceAnims[index].interpolate({
            inputRange: [0, 1],
            outputRange: [0.5, 1],
          })

          return (
            <Animated.View
              key={step.id}
              style={[
                styles.step,
                {
                  opacity: fadeAnims[index],
                  transform: [{ scale }],
                },
              ]}
            >
              <View style={styles.iconContainer}>
                <Ionicons name={step.icon} size={40} color={colors.primary} />
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{step.id}</Text>
                </View>
              </View>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </Animated.View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: spacing.xxxl + spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background.white,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxxl + spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    textAlign: 'center',
  },
  titleGradient: {
    ...typography.h2,
    marginLeft: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.text.secondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  stepsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 24,
  },
  step: {
    flex: 1,
    minWidth: 280,
    alignItems: 'center',
    padding: 24,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  stepNumber: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Inter',
  },
  stepTitle: {
    ...typography.h5,
    color: colors.text.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
    fontWeight: '700',
  },
  stepDescription: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    fontWeight: '500',
  },
})
