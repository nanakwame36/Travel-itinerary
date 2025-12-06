import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useMemo } from 'react'
import { View, StyleSheet, ScrollView, Platform, Text, TouchableOpacity } from 'react-native'
import Animated, { useAnimatedStyle, interpolate } from 'react-native-reanimated'

import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import ParallaxHero from '../components/ParallaxHero'
import MinimalCTASection from '../components/MinimalCTASection'
import MinimalDestinationsSection from '../components/MinimalDestinationsSection'
import MinimalFooter from '../components/MinimalFooter'
import PremiumSearchModule from '../components/PremiumSearchModule'
import useTheme from '../hooks/useTheme'
import { useParallax } from '../motion/useParallax'
import { useScrollFade } from '../utils/scrollFade'
import { initSmoothScroll, setupScrollAnimations } from '../utils/smoothScroll'
import { spacing } from '../utils/typography'
import '../styles/globalStyles'

/**
 * Premium Minimal Luxury Homepage
 * Clean, elegant, Airbnb-style design with high whitespace
 */
export default function MinimalHomePage({ navigation }) {
  const scrollViewRef = useRef(null)
  const { theme } = useTheme()
  const { translateY, onScroll } = useParallax(0.35)

  // Initialize smooth scrolling
  React.useEffect(() => {
    if (Platform.OS === 'web') {
      initSmoothScroll()
      setTimeout(() => {
        setupScrollAnimations()
      }, 500)
    }
  }, [])
  
  // Animated styles - create scrollY shared value for compatibility
  const scrollY = translateY // Use translateY as scrollY for compatibility
  const headerFade = useScrollFade(scrollY, 0, 80)
  
  // Wallpaper parallax animation
  const wallpaperAnimated = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))
  
  // Optional dimming overlay animation
  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [0, 200], [0, 0.35]),
  }))

  // Memoized handlers
  const handleSearch = useMemo(
    () => () => {
      // Search button shows activities inline, doesn't navigate
      // Handler kept for compatibility
    },
    []
  )

  const handleDestinationPress = useMemo(
    () => destination => {
      // When clicking a destination card, navigate to CreateTrip with that destination
      if (navigation) {
        navigation.navigate('CreateTrip', { destination })
      }
    },
    [navigation]
  )

  const handleGenerateTrip = useMemo(
    () => () => {
      // Generate My Trip navigates to CreateTrip for AI itinerary generation
      if (navigation) {
        navigation.navigate('CreateTrip')
      }
    },
    [navigation]
  )

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <View style={[styles.container, { flex: 1, padding: 16 }]}>
        {/* App Header - Must be above all content */}
        <AppHeader navigation={navigation} />

      {/* Spacer for fixed header on web */}
      {Platform.OS === 'web' && <View style={styles.headerSpacer} />}

      <Animated.ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        onScroll={onScroll}
        scrollEventThrottle={16}
        decelerationRate="normal"
        bounces={true}
        contentContainerStyle={
          Platform.OS === 'web' ? { paddingBottom: spacing.xxxl } : { paddingBottom: 80 } // Space for bottom navigation on mobile
        }
        {...(Platform.OS === 'web'
          ? {
              style: {
                ...styles.scrollView,
                zIndex: 1, // Lower than header
                position: 'relative',
              },
            }
          : {})}
      >
        {/* Parallax Hero Header */}
        <View style={{ position: 'relative', height: 240, width: '100%' }}>
          <ParallaxHero
            scrollY={translateY}
            image="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80&auto=format&fit=crop"
            height={240}
          />
          
          {/* Overlay gradient */}
          <LinearGradient
            colors={[
              theme.gradient[0],
              theme.gradient[1],
              'rgba(58,134,255,0.25)', // neon edge glow
            ]}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />
          
          {/* Optional dimming overlay */}
          <Animated.View style={[styles.dimOverlay, dimStyle]} />

          {/* Header text with fade */}
          <Animated.View
            style={[
              {
                paddingTop: 60,
                paddingHorizontal: 22,
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
              },
              headerFade,
            ]}
          >
            <Text
              style={{
                fontSize: 32,
                fontWeight: '700',
                color: theme.palette.text,
              }}
            >
              Explore Your Journey
            </Text>

            <Text
              style={{
                marginTop: 4,
                fontSize: 15,
                color: theme.palette.textSecondary,
              }}
            >
              Smart AI-powered planning.
            </Text>
          </Animated.View>
        </View>

        {/* Discover Destinations Section - Moved to top */}
        <MinimalDestinationsSection onDestinationPress={handleDestinationPress} />

        {/* Premium Search Module */}
        <PremiumSearchModule onSearch={handleSearch} />

        {/* AI Trip Generator CTA */}
        <MinimalCTASection onGenerateTrip={handleGenerateTrip} />

        {/* Cinematic Travel Feed Button */}
        <TouchableOpacity
          style={styles.cinematicButton}
          onPress={() => navigation?.navigate('CinematicFeed')}
        >
          <Text style={styles.cinematicButtonText}>🎬 Cinematic Travel Feed</Text>
        </TouchableOpacity>

        {/* Footer */}
        <MinimalFooter />
      </Animated.ScrollView>

        {/* Bottom Navigation (Mobile only) */}
        {Platform.OS !== 'web' && <BottomNavigation />}
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    ...(Platform.OS === 'web' && {
      position: 'relative',
    }),
  },
  scrollView: {
    flex: 1,
  },
  headerSpacer: {
    height: 70, // Approximate header height to prevent content from going under fixed header
    ...(Platform.OS === 'web' && {
      height: 70,
    }),
  },
  wallpaper: {
    position: 'absolute',
    width: '100%',
    height: '120%', // Extra height for parallax effect
    top: -40,
    left: 0,
    right: 0,
  },
  dimOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  cinematicButton: {
    backgroundColor: '#111',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginHorizontal: 16,
  },
  cinematicButtonText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '700',
  },
})
