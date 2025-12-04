import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native'

import { colors, spacing, shadows } from '../utils/typography'

const { width } = Dimensions.get('window')
const isMobile = width < 768

/**
 * Minimal Luxury AI Trip Generator CTA Section
 * Centered callout with subtle background
 */
export default function MinimalCTASection({ onGenerateTrip }) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Ready to plan the perfect trip?</Text>
        <Text style={styles.subtitle}>Let our AI build your itinerary instantly.</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={onGenerateTrip}
          activeOpacity={0.9}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Generate My Trip</Text>
            <Ionicons name="sparkles" size={20} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: Platform.OS === 'web' ? spacing.xl : 0, // No side padding on mobile
    paddingVertical: spacing.xxxl,
    backgroundColor: '#000000',
  },
  content: {
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: Platform.OS === 'web' ? 36 : 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 26,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  button: {
    borderRadius: 28,
    overflow: 'hidden',
    ...shadows.md,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md + 6,
    paddingHorizontal: spacing.xl + spacing.md,
    gap: spacing.sm,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
})
