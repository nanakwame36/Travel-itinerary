import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Dimensions,
  Platform,
} from 'react-native'

import { spacing } from '../utils/typography'

import AnimatedBackground from './AnimatedBackground'


const { width, height } = Dimensions.get('window')

/**
 * Modernized Hero Section
 * Innovative animated background with scenic image overlay
 */
export default function MinimalHero() {
  const heroHeight = height * 0.4 // 40% of viewport

  return (
    <View style={styles.container}>
      {/* Animated background layer */}
      <AnimatedBackground />

      {/* Scenic image overlay with blend mode */}
      <View style={[styles.imageContainer, { height: heroHeight }]}>
        <ImageBackground
          source={{
            uri: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80&auto=format&fit=crop',
          }}
          style={styles.backgroundImage}
          resizeMode="cover"
        >
          {/* Modern gradient overlay with blend - dark theme */}
          <LinearGradient
            colors={['rgba(0, 0, 0, 0.85)', 'rgba(0, 0, 0, 0.75)', 'rgba(0, 0, 0, 0.9)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.overlay}
          >
            {/* Subtle accent gradient */}
            <LinearGradient
              colors={[
                'transparent',
                'rgba(20, 164, 108, 0.1)',
                'rgba(20, 164, 108, 0.15)',
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.accentOverlay}
            />
          </LinearGradient>
        </ImageBackground>
      </View>

      {/* Content overlay */}
      <View style={[styles.contentContainer, { height: heroHeight }]}>
        <View style={styles.content}>
          <Text style={styles.title}>Plan Your Trip</Text>
          <Text style={styles.subtitle} numberOfLines={0}>
            Discover amazing destinations and create unforgettable memories
          </Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#000000',
  },
  imageContainer: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    opacity: 0.4,
    ...(Platform.OS === 'web'
      ? {
          mixBlendMode: 'overlay',
          filter: 'blur(0.5px)',
        }
      : {}),
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  accentOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  contentContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Platform.OS === 'web' ? spacing.xl : spacing.md, // Add side padding on mobile
    paddingTop: Platform.OS !== 'web' ? spacing.lg : 0, // Top padding on mobile
    paddingBottom: Platform.OS !== 'web' ? 140 : 0, // More space for search module on mobile
    zIndex: 1, // Lower z-index so search module can appear above
    ...(Platform.OS !== 'web'
      ? {
          pointerEvents: 'box-none', // Allow touches to pass through to children
        }
      : {}),
  },
  content: {
    alignItems: 'center',
    maxWidth: 800,
    paddingHorizontal: Platform.OS !== 'web' ? spacing.lg : 0, // Add horizontal padding on mobile
    width: '100%',
  },
  title: {
    fontSize: Platform.OS === 'web' ? 64 : 48,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.md,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
    ...(Platform.OS !== 'web' && {
      paddingHorizontal: spacing.md, // Extra padding for title on mobile
    }),
  },
  subtitle: {
    fontSize: Platform.OS === 'web' ? 20 : 16, // Slightly smaller on mobile
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: Platform.OS === 'web' ? 28 : 24, // Better line height for mobile
    opacity: 0.95,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
    paddingHorizontal: Platform.OS !== 'web' ? spacing.md : 0, // Padding on mobile to prevent cutoff
    flexWrap: 'wrap', // Ensure text wraps
  },
})
