import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import GradientText from './GradientText'

export default function CTASection({ onGenerateTrip }) {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=75&auto=format&fit=crop',
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(20, 164, 108, 0.9)', 'rgba(20, 164, 108, 0.7)']}
          style={styles.gradient}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.titleContainer}>
              <Text style={styles.title}>Ready to plan the</Text>
              <GradientText
                colors={['#FFFFFF', colors.primary, colors.primaryLight]}
                style={styles.titleGradient}
              >
                perfect trip?
              </GradientText>
            </View>
            <Text style={styles.subtitle}>
              Let AI create a personalized itinerary tailored just for you
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={onGenerateTrip}
              activeOpacity={0.8}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons name="sparkles" size={24} color="#FFFFFF" />
              <Text style={styles.buttonText}>Generate My Trip</Text>
            </TouchableOpacity>
          </Animated.View>
        </LinearGradient>
      </ImageBackground>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 400,
    borderRadius: 0,
    overflow: 'hidden',
    marginVertical: 0,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    maxWidth: 600,
  },
  titleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text.inverse,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 16,
  },
  titleGradient: {
    ...typography.h2,
    marginLeft: spacing.sm,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 16,
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.text.inverse,
    marginBottom: spacing.xl,
    textAlign: 'center',
    opacity: 0.98,
    fontWeight: '600',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background.white,
    paddingVertical: spacing.md + 6,
    paddingHorizontal: spacing.xxl + spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.clickable,
    borderWidth: 2,
    borderColor: colors.primary,
    minWidth: 220,
  },
  buttonText: {
    ...typography.buttonLarge,
    color: colors.primary,
  },
})
