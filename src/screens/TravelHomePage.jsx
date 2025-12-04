import React, { useRef, useState, useMemo } from 'react'
import { View, StyleSheet, ScrollView, Dimensions, Platform } from 'react-native'

import AppHeader from '../components/AppHeader'
import CTASection from '../components/CTASection'
import DestinationCard from '../components/DestinationCard'
import Footer from '../components/Footer'
import GradientText from '../components/GradientText'
import Hero from '../components/Hero'
import HowItWorks from '../components/HowItWorks'
import ItineraryCard from '../components/ItineraryCard'
import LoadingScreen from '../components/LoadingScreen'
import PlanTripWrapper from '../components/PlanTripWrapper'
import SafeText from '../components/SafeText'
import useTheme from '../hooks/useTheme'
import { typography, colors, spacing } from '../utils/typography'
import '../styles/globalStyles'
import { initSmoothScroll, setupScrollAnimations } from '../utils/smoothScroll'

// Lazy load heavy animation components
let AnimatedDestinationBackground = null
let AnimatedActivityBackground = null

// Helper functions for responsive design (memoized)
const getIsMobile = () => {
  const { width } = Dimensions.get('window')
  return width < 768
}

const getIsTablet = () => {
  const { width } = Dimensions.get('window')
  return width >= 768 && width < 1024
}

// Memoized mock data
const destinations = [
  {
    id: 1,
    name: 'Bali',
    location: 'Indonesia',
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=75&auto=format&fit=crop',
    tags: ['Adventure', 'Beach'],
  },
  {
    id: 2,
    name: 'Dubai',
    location: 'UAE',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=75&auto=format&fit=crop',
    tags: ['Luxury', 'Modern'],
  },
  {
    id: 3,
    name: 'Tokyo',
    location: 'Japan',
    image:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=75&auto=format&fit=crop',
    tags: ['Foodie', 'Culture'],
  },
  {
    id: 4,
    name: 'Paris',
    location: 'France',
    image:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=75&auto=format&fit=crop',
    tags: ['Romantic', 'Culture'],
  },
  {
    id: 5,
    name: 'New York',
    location: 'USA',
    image:
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=75&auto=format&fit=crop',
    tags: ['Urban', 'Foodie'],
  },
  {
    id: 6,
    name: 'Sydney',
    location: 'Australia',
    image:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=75&auto=format&fit=crop',
    tags: ['Beach', 'Adventure'],
  },
]

const itineraries = [
  {
    id: 1,
    title: '3 Days in Tokyo — Food + Culture',
    image:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=75&auto=format&fit=crop',
    tags: ['Foodie', 'Culture', 'Hidden Gems'],
    duration: '3 days',
  },
  {
    id: 2,
    title: '5 Days in Bali — Adventure & Relaxation',
    image:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=75&auto=format&fit=crop',
    tags: ['Adventure', 'Beach', 'Wellness'],
    duration: '5 days',
  },
  {
    id: 3,
    title: '4 Days in Paris — Romantic Getaway',
    image:
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=75&auto=format&fit=crop',
    tags: ['Romantic', 'Culture', 'Foodie'],
    duration: '4 days',
  },
  {
    id: 4,
    title: '7 Days in Dubai — Luxury Experience',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=75&auto=format&fit=crop',
    tags: ['Luxury', 'Modern', 'Shopping'],
    duration: '7 days',
  },
]

export default function TravelHomePage({ navigation }) {
  const { theme } = useTheme()
  const scrollViewRef = useRef(null)
  const [isMobile, setIsMobile] = useState(getIsMobile())
  const [isTablet, setIsTablet] = useState(getIsTablet())
  const [showAnimations, setShowAnimations] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Memoize handlers to prevent re-renders
  const handleGenerateTrip = useMemo(
    () => () => {
      if (navigation) {
        navigation.navigate('CreateTrip')
      }
    },
    [navigation]
  )

  const handleExploreDestinations = useMemo(
    () => () => {
      if (navigation) {
        navigation.navigate('Discover')
      }
    },
    [navigation]
  )

  const handleSearch = useMemo(
    () => searchData => {
      console.log('Search data:', searchData)
      if (navigation) {
        navigation.navigate('CreateTrip', { searchData })
      }
    },
    [navigation]
  )

  const handleDestinationPress = useMemo(
    () => destination => {
      if (navigation) {
        navigation.navigate('CreateTrip', { destination })
      }
    },
    [navigation]
  )

  const handleViewItinerary = useMemo(
    () => itinerary => {
      if (navigation) {
        navigation.navigate('Itinerary', { itinerary })
      }
    },
    [navigation]
  )

  const handleGenerateSimilar = useMemo(
    () => itinerary => {
      if (navigation) {
        navigation.navigate('CreateTrip', { similarTo: itinerary })
      }
    },
    [navigation]
  )

  // Optimized loading - faster initial render
  React.useEffect(() => {
    // Initialize smooth scrolling
    if (Platform.OS === 'web') {
      initSmoothScroll()
      // Setup scroll-triggered animations after a short delay
      setTimeout(() => {
        setupScrollAnimations()
      }, 500)
    }

    // Load heavy animation components asynchronously after initial render
    if (Platform.OS === 'web') {
      // On web, load animations after a delay to prioritize content
      setTimeout(() => {
        AnimatedDestinationBackground =
          require('../components/AnimatedDestinationBackground').default
        AnimatedActivityBackground =
          require('../components/AnimatedActivityBackground').default
        setShowAnimations(true)
      }, 2000)
    } else {
      // On native, load immediately but delay rendering
      AnimatedDestinationBackground =
        require('../components/AnimatedDestinationBackground').default
      AnimatedActivityBackground =
        require('../components/AnimatedActivityBackground').default
      setTimeout(() => {
        setShowAnimations(true)
      }, 1500)
    }

    // Reduce loading time significantly - show content faster
    const loadingTimer = setTimeout(() => {
      setIsLoading(false)
    }, 150) // Reduced from 800ms to 150ms

    // Handle window resize
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setIsMobile(window.width < 768)
      setIsTablet(window.width >= 768 && window.width < 1024)
    })

    return () => {
      clearTimeout(loadingTimer)
      subscription?.remove()
    }
  }, [])

  // Memoize destination cards - only render visible ones initially
  const destinationCards = useMemo(
    () =>
      destinations
        .slice(0, isMobile ? 3 : 4)
        .map(destination => (
          <DestinationCard
            key={destination.id}
            destination={destination}
            onPress={() => handleDestinationPress(destination)}
          />
        )),
    [handleDestinationPress, isMobile]
  )

  // Memoize itinerary cards - only render first 2 initially
  const itineraryCards = useMemo(
    () =>
      itineraries
        .slice(0, 2)
        .map(itinerary => (
          <ItineraryCard
            key={itinerary.id}
            itinerary={itinerary}
            onView={() => handleViewItinerary(itinerary)}
            onGenerateSimilar={() => handleGenerateSimilar(itinerary)}
          />
        )),
    [handleViewItinerary, handleGenerateSimilar]
  )

  // Show loading screen while initializing
  if (isLoading) {
    return <LoadingScreen message="Preparing your travel experience..." />
  }

  return (
    <View style={styles.container}>
      {/* App Header with User Menu */}
      <AppHeader navigation={navigation} />

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS !== 'web'}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={3}
        scrollEventThrottle={16}
        decelerationRate="normal"
        bounces={true}
        {...(Platform.OS === 'web' && {
          // Web-specific smooth scroll props
          contentContainerStyle: { paddingBottom: spacing.xxxl },
        })}
      >
        {/* Hero Section */}
        <View style={styles.heroContainer}>
          <Hero
            onGenerateTrip={handleGenerateTrip}
            onExploreDestinations={handleExploreDestinations}
          />
          {!isMobile && (
            <View style={styles.searchModuleContainer}>
              <PlanTripWrapper
                onSearch={handleSearch}
                defaultDesign="hero"
                showDesignSelector={false}
              />
            </View>
          )}
        </View>

        {/* Mobile Search Module */}
        {isMobile && (
          <View style={styles.mobileSearchContainer}>
            <PlanTripWrapper
              onSearch={handleSearch}
              defaultDesign="wizard"
              showDesignSelector={false}
            />
          </View>
        )}

        {/* Discover Destinations Section */}
        <View style={[styles.section, styles.destinationsSection]}>
          {showAnimations && AnimatedDestinationBackground && (
            <AnimatedDestinationBackground />
          )}
          <View style={styles.sectionHeader}>
            <View>
              <View style={styles.titleRow}>
                <SafeText style={styles.sectionTitle}>Explore Top</SafeText>
                <GradientText
                  colors={[colors.primary, colors.primaryLight, colors.primaryDark]}
                  style={styles.sectionTitleGradient}
                >
                  Destinations
                </GradientText>
              </View>
              <SafeText style={styles.sectionSubtitle}>
                Hand-selected places curated for your perfect trip.
              </SafeText>
            </View>
          </View>
          <View
            style={[
              styles.destinationsGrid,
              isMobile && styles.destinationsGridMobile,
              isTablet && styles.destinationsGridTablet,
            ]}
          >
            {destinationCards}
          </View>
        </View>

        {/* Popular Itineraries Section */}
        <View style={[styles.section, styles.itinerarySection]}>
          {showAnimations && AnimatedActivityBackground && <AnimatedActivityBackground />}
          <View style={styles.sectionHeader}>
            <View style={styles.titleRow}>
              <SafeText style={styles.sectionTitle}>Itineraries</SafeText>
              <GradientText
                colors={[colors.primary, colors.primaryLight, colors.primaryDark]}
                style={styles.sectionTitleGradient}
              >
                Built For You
              </GradientText>
            </View>
          </View>
          <View
            style={[
              styles.itinerariesGrid,
              isMobile && styles.itinerariesGridMobile,
              isTablet && styles.itinerariesGridTablet,
            ]}
          >
            {itineraryCards}
          </View>
        </View>

        {/* How It Works Section */}
        <HowItWorks />

        {/* Big CTA Section */}
        <CTASection onGenerateTrip={handleGenerateTrip} />

        {/* Footer */}
        <Footer />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: Dimensions.get('window').height * 0.9,
    paddingHorizontal: 24,
  },
  searchModuleContainer: {
    position: 'absolute',
    right: 24,
    top: '50%',
    transform: [{ translateY: -200 }],
    zIndex: 10,
  },
  mobileSearchContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  section: {
    width: '100%',
    paddingVertical: spacing.xxxl + spacing.xl,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background.white,
    position: 'relative',
    overflow: 'hidden',
  },
  destinationsSection: {
    backgroundColor: colors.background.gray,
  },
  itinerarySection: {
    backgroundColor: colors.background.gray,
  },
  sectionHeader: {
    marginBottom: spacing.xxl + spacing.lg,
    maxWidth: 1400,
    alignSelf: 'center',
    width: '100%',
    position: 'relative',
    zIndex: 1,
    paddingHorizontal: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text.primary,
    fontSize: 52,
    fontWeight: '900',
  },
  sectionTitleGradient: {
    ...typography.h2,
    fontSize: 52,
    fontWeight: '900',
    marginLeft: spacing.xs,
  },
  sectionSubtitle: {
    ...typography.bodyLarge,
    color: colors.text.secondary,
    fontWeight: '600',
    fontSize: 20,
    marginTop: spacing.sm,
  },
  destinationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
    maxWidth: 1200,
    alignSelf: 'center',
    width: '100%',
    position: 'relative',
    zIndex: 1,
  },
  destinationsGridMobile: {
    flexDirection: 'column',
  },
  itinerariesGrid: {
    flexDirection: 'column',
    gap: spacing.lg,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
    position: 'relative',
    zIndex: 1,
  },
  destinationsGridTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  itinerariesGridMobile: {
    flexDirection: 'column',
    maxWidth: '100%',
    paddingHorizontal: spacing.md,
  },
  itinerariesGridTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    maxWidth: 1200,
    gap: spacing.xl,
  },
})
