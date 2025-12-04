import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Animated,
  Dimensions,
  Platform,
} from 'react-native'
import { TouchableOpacity } from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import GradientText from './GradientText'

const { width, height } = Dimensions.get('window')

export default function Hero({ onGenerateTrip, onExploreDestinations }) {
  const parallaxAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const titleAnim = useRef(new Animated.Value(0)).current
  const subtitleAnim = useRef(new Animated.Value(0)).current
  const buttonAnim = useRef(new Animated.Value(0)).current
  const floatingAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    // Faster, optimized animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400, // Reduced from 800ms
        useNativeDriver: true,
      }),
      Animated.spring(titleAnim, {
        toValue: 1,
        tension: 60, // Faster spring
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(subtitleAnim, {
        toValue: 1,
        duration: 400, // Reduced from 600ms
        delay: 100, // Reduced delay
        useNativeDriver: true,
      }),
      Animated.spring(buttonAnim, {
        toValue: 1,
        tension: 60,
        friction: 7,
        delay: 200, // Reduced delay
        useNativeDriver: true,
      }),
    ]).start()

    // Floating animation for subtle movement
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatingAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(floatingAnim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start()
  }, [])

  const handleScroll = event => {
    const scrollY = event.nativeEvent.contentOffset.y
    parallaxAnim.setValue(scrollY)
  }

  const parallaxStyle = {
    transform: [
      {
        translateY: parallaxAnim.interpolate({
          inputRange: [0, height],
          outputRange: [0, height * 0.5],
          extrapolate: 'clamp',
        }),
      },
      {
        scale: parallaxAnim.interpolate({
          inputRange: [0, height],
          outputRange: [1, 1.2],
          extrapolate: 'clamp',
        }),
      },
    ],
  }

  const floatingY = floatingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  })

  const titleOpacity = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  })

  const titleTranslateY = titleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  })

  const subtitleOpacity = subtitleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  })

  const buttonOpacity = buttonAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  })

  const buttonScale = buttonAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1],
  })

  return (
    <View style={styles.container} accessibilityRole="banner">
      <Animated.View
        style={[styles.imageContainer, parallaxStyle, { opacity: fadeAnim }]}
      >
        <ImageBackground
          source={{
            uri: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&q=75&auto=format&fit=crop',
          }}
          style={styles.backgroundImage}
          resizeMode="cover"
          accessibilityLabel="Scenic travel destination background"
        >
          {/* Enhanced gradient overlay */}
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.5)']}
            locations={[0, 0.5, 1]}
            style={styles.gradient}
          />
          {/* Subtle overlay pattern */}
          <View style={styles.overlayPattern} />
        </ImageBackground>
      </Animated.View>

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: floatingY }],
          },
        ]}
      >
        <View style={styles.textContainer}>
          {/* Decorative element */}
          <View style={styles.decorativeLine} />

          {/* Title with enhanced animation */}
          <Animated.View
            style={[
              styles.titleContainer,
              {
                opacity: titleOpacity,
                transform: [{ translateY: titleTranslateY }],
              },
            ]}
          >
            <Text style={styles.titlePrefix}>Discover Your</Text>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Next</Text>
              <GradientText
                colors={[
                  '#FFFFFF',
                  colors.primary,
                  colors.primaryLight,
                  colors.primaryDark,
                ]}
                style={styles.titleGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                Adventure
              </GradientText>
            </View>
          </Animated.View>

          {/* Subtitle with animation */}
          <Animated.View
            style={[
              styles.subtitleContainer,
              {
                opacity: subtitleOpacity,
              },
            ]}
          >
            <Text style={styles.subtitle}>
              Plan the perfect trip with AI — anywhere in the world.
            </Text>
            <View style={styles.subtitleAccent} />
          </Animated.View>

          {/* Buttons with enhanced styling */}
          <Animated.View
            style={[
              styles.buttonContainer,
              {
                opacity: buttonOpacity,
                transform: [{ scale: buttonScale }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={onGenerateTrip}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Generate trip with AI"
              accessibilityHint="Create a personalized travel itinerary using AI"
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryButtonGradient}
              >
                <View style={styles.buttonIconContainer}>
                  <View style={styles.buttonIconBackground}>
                    <Text style={styles.buttonIcon}>✨</Text>
                  </View>
                </View>
                <Text style={styles.primaryButtonText}>Generate Trip with AI</Text>
                <View style={styles.buttonArrow}>
                  <Text style={styles.buttonArrowText}>→</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onExploreDestinations}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Explore destinations"
              accessibilityHint="Browse available travel destinations"
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <View style={styles.secondaryButtonContent}>
                <Text style={styles.secondaryButtonText}>Explore Destinations</Text>
                <View style={styles.secondaryButtonUnderline} />
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* Trust indicators */}
          <Animated.View
            style={[
              styles.trustIndicators,
              {
                opacity: subtitleOpacity,
              },
            ]}
          >
            <View style={styles.trustItem}>
              <Text style={styles.trustIcon}>✓</Text>
              <Text style={styles.trustText}>AI-Powered</Text>
            </View>
            <View style={styles.trustItem}>
              <Text style={styles.trustIcon}>🌍</Text>
              <Text style={styles.trustText}>Global Coverage</Text>
            </View>
            <View style={styles.trustItem}>
              <Text style={styles.trustIcon}>⚡</Text>
              <Text style={styles.trustText}>Instant Results</Text>
            </View>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: height * 0.9,
    position: 'relative',
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'absolute',
    width: '100%',
    height: '120%',
    top: -height * 0.1,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    width: '100%',
    height: '100%',
  },
  overlayPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(20, 164, 108, 0.03)',
    // Subtle pattern overlay
  },
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    zIndex: 1,
  },
  textContainer: {
    maxWidth: 700,
    alignItems: 'flex-start',
  },
  decorativeLine: {
    width: 60,
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
    ...shadows.sm,
    shadowColor: colors.primary,
  },
  titleContainer: {
    marginBottom: spacing.lg,
  },
  titlePrefix: {
    ...typography.h2,
    color: colors.text.inverse,
    fontWeight: '700',
    fontSize: 48,
    marginBottom: spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 12,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.text.inverse,
    fontWeight: '800',
    letterSpacing: -1,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 16,
  },
  titleGradient: {
    ...typography.h1,
    fontWeight: '800',
    letterSpacing: -1,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 16,
  },
  subtitleContainer: {
    marginBottom: spacing.xxl,
    position: 'relative',
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.text.inverse,
    opacity: 0.98,
    fontWeight: '600',
    fontSize: 22,
    lineHeight: 34,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    maxWidth: '90%',
  },
  subtitleAccent: {
    position: 'absolute',
    bottom: -8,
    left: 0,
    width: 40,
    height: 2,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    opacity: 0.6,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: spacing.lg,
    flexWrap: 'wrap',
    marginBottom: spacing.xxl,
  },
  primaryButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.clickable,
    minWidth: 240,
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 6,
    paddingHorizontal: spacing.xl + spacing.md,
  },
  buttonIconContainer: {
    marginRight: spacing.xs,
  },
  buttonIconBackground: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    fontSize: 18,
  },
  primaryButtonText: {
    ...typography.button,
    color: colors.text.inverse,
    fontWeight: '700',
    fontSize: 16,
  },
  buttonArrow: {
    marginLeft: spacing.xs,
  },
  buttonArrowText: {
    fontSize: 20,
    color: colors.text.inverse,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: spacing.md + 6,
    paddingHorizontal: spacing.xl,
  },
  secondaryButtonContent: {
    position: 'relative',
  },
  secondaryButtonText: {
    ...typography.button,
    color: colors.text.inverse,
    opacity: 0.95,
    fontWeight: '600',
    fontSize: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  secondaryButtonUnderline: {
    position: 'absolute',
    bottom: 2,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: borderRadius.full,
  },
  trustIndicators: {
    flexDirection: 'row',
    gap: spacing.xl,
    flexWrap: 'wrap',
    marginTop: spacing.lg,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backdropFilter: 'blur(10px)',
  },
  trustIcon: {
    fontSize: 16,
  },
  trustText: {
    ...typography.caption,
    color: colors.text.inverse,
    fontWeight: '600',
    fontSize: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
})
