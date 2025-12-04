import React from 'react'
import { ScrollView, View, Platform, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Animated from 'react-native-reanimated'

import useTheme from '../hooks/useTheme'
import useParallax from '../hooks/useParallax'
import { useScrollFade, useScrollShrink } from '../utils/scrollFade'
import SafeText from '../components/SafeText'
import HeroBanner from '../components/HeroBanner'
import ParallaxHero from '../components/ParallaxHero'
import PersonaScroller from '../components/PersonaScroller'
import SectionTitle from '../components/SectionTitle'
import DestinationCard from '../components/DestinationCard'
import TripCard from '../components/TripCard'
import MagneticButton from '../components/MagneticButton'
import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import { useAuth } from '../context/AuthContext'
import { useTrips } from '../hooks/useTrips'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

export default function HomeScreenA2({ navigation }) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { trips, loading: tripsLoading } = useTrips(user?.id)
  const { scrollY, onScroll } = useParallax()

  const handleTripPress = trip => {
    navigation.navigate('Itinerary', { trip })
  }

  const handleSeeAllTrips = () => {
    navigation.navigate('Trips')
  }

  const isWeb = Platform.OS === 'web'
  
  // Animated styles
  const headerFade = useScrollFade(scrollY, 0, 60)
  const searchShrink = useScrollShrink(scrollY, 0, 100)

  return (
    <View style={[styles.container, { backgroundColor: theme.palette.background }]}>
      {/* App Header - Must be above all content (web only) */}
      {isWeb && <AppHeader navigation={navigation} />}

      {/* Spacer for fixed header on web */}
      {isWeb && <View style={styles.headerSpacer} />}

      <Animated.ScrollView
        style={styles.scrollView}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: isWeb ? spacing.xxl : 80, // Space for bottom navigation on mobile
        }}
      >
        {/* Parallax Hero Header */}
        <ParallaxHero
          scrollY={scrollY}
          image="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80&auto=format&fit=crop"
          height={260}
        />
        
        {/* Animated Hero Banner (shrinks on scroll) */}
        <Animated.View style={[styles.heroContainer, searchShrink]}>
          <HeroBanner onStart={() => navigation.navigate('CreateTrip')} />
        </Animated.View>

        <View style={{ paddingHorizontal: spacing.md }}>
          <SectionTitle>Travel Personas</SectionTitle>
          <PersonaScroller />

          <SectionTitle>Popular Destinations</SectionTitle>
          <DestinationCard title="Paris" image="https://images.unsplash.com/photo-1502602898657-3e91760cbb34" />
          <DestinationCard title="Tokyo" image="https://images.unsplash.com/photo-1505069442587-70cce9b01c31" />
          <DestinationCard title="Santorini" image="https://images.unsplash.com/photo-1505731132164-cca1e9e5c3f2" />

          {/* Saved Trips Section */}
          <View style={styles.tripsSection}>
            <View style={styles.sectionHeader}>
              <SafeText style={[styles.sectionTitle, { color: theme.palette.text }]}>Your Trips</SafeText>
              {trips.length > (isWeb ? 6 : 3) && (
                <TouchableOpacity onPress={handleSeeAllTrips}>
                  <SafeText style={[styles.seeAllText, { color: theme.palette.primary }]}>See All</SafeText>
                </TouchableOpacity>
              )}
            </View>

            {tripsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.palette.primary} />
                <SafeText style={[styles.loadingText, { color: theme.palette.textSecondary }]}>
                  Loading trips...
                </SafeText>
              </View>
            ) : trips.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="airplane-outline" size={64} color={theme.palette.textSecondary} />
                <SafeText style={[styles.emptyText, { color: theme.palette.text }]}>No trips yet</SafeText>
                <SafeText style={[styles.emptySubtext, { color: theme.palette.textSecondary }]}>
                  Create your first trip to get started!
                </SafeText>
                <MagneticButton
                  title="Create Your First Trip"
                  onPress={() => navigation.navigate('CreateTrip')}
                  style={[styles.emptyButton, { backgroundColor: theme.palette.primary }]}
                />
              </View>
            ) : (
              <View style={isWeb ? styles.tripsGrid : styles.tripsList}>
                {trips.slice(0, isWeb ? 6 : 3).map(trip => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    onPress={() => handleTripPress(trip)}
                    style={isWeb ? styles.tripCardWeb : null}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </Animated.ScrollView>

      {/* Bottom Navigation (Mobile only) */}
      {!isWeb && <BottomNavigation />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSpacer: {
    height: 70, // Approximate header height to prevent content from going under fixed header
  },
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    paddingHorizontal: spacing.md,
    marginTop: -60, // Overlap with parallax hero
    zIndex: 1,
  },
  tripsSection: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
  },
  seeAllText: {
    ...typography.bodyBold,
    fontSize: 14,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    ...typography.h3,
    marginTop: spacing.md,
  },
  emptySubtext: {
    ...typography.body,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  emptyButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    marginTop: spacing.lg,
  },
  emptyButtonText: {
    ...typography.bodyBold,
    color: '#fff',
  },
  tripsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tripsList: {
    gap: spacing.md,
  },
  tripCardWeb: {
    flex: 1,
    minWidth: '30%',
    maxWidth: '48%',
  },
})

