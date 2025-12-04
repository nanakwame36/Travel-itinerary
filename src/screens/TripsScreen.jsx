import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native'

import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import IntroductionModal from '../components/IntroductionModal'
import SafeText from '../components/SafeText'
import TripCard from '../components/TripCard'
import { useAuth } from '../context/AuthContext'
import { useIntroduction } from '../hooks/useIntroduction'
import { useTrips } from '../hooks/useTrips'
import useTheme from '../hooks/useTheme'
import { typography, spacing, colors, borderRadius, shadows } from '../utils/typography'

export default function TripsScreen({ navigation }) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { showIntro, markAsSeen } = useIntroduction('trips')
  const [showModal, setShowModal] = useState(showIntro)
  const { trips, loading, error, removeTrip, refetch } = useTrips(user?.id)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    // Defer to avoid setState in effect
    setTimeout(() => {
      setShowModal(showIntro)
    }, 0)
  }, [showIntro])

  // Refresh trips when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (user?.id) {
        refetch()
      }
    })
    return unsubscribe
  }, [navigation, user?.id, refetch])

  const handleGotIt = () => {
    markAsSeen()
    setShowModal(false)
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const handleTripPress = trip => {
    navigation.navigate('Itinerary', { trip })
  }

  const handleDeleteTrip = tripId => {
    removeTrip(tripId)
  }

  const sortedTrips = [...(trips || [])].sort((a, b) => {
    const dateA = new Date(a.start_date || a.created_at || 0)
    const dateB = new Date(b.start_date || b.created_at || 0)
    return dateB - dateA // Most recent first
  })

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <View style={[styles.container, { flex: 1, padding: 16 }]}>
      {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
      <ScrollView
        style={styles.content}
        contentContainerStyle={Platform.OS !== 'web' ? { paddingBottom: 80 } : undefined}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.innerContent}>
          <SafeText style={styles.title}>My Trips</SafeText>
          <SafeText style={styles.subtitle}>View and manage your trips</SafeText>

          {loading && !refreshing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <SafeText style={styles.loadingText}>Loading trips...</SafeText>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={48} color="#FF6B6B" />
              <SafeText style={styles.errorText}>Error loading trips</SafeText>
              <SafeText style={styles.errorSubtext}>{error}</SafeText>
              <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                <SafeText style={styles.retryButtonText}>Retry</SafeText>
              </TouchableOpacity>
            </View>
          ) : sortedTrips.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="airplane-outline"
                size={64}
                color="rgba(255, 255, 255, 0.3)"
              />
              <SafeText style={styles.emptyText}>No trips yet</SafeText>
              <SafeText style={styles.emptySubtext}>
                Create your first trip to get started!
              </SafeText>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => navigation.navigate('CreateTrip')}
              >
                <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                <SafeText style={styles.createButtonText}>
                  Create Your First Trip
                </SafeText>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.tripsList}>
              {sortedTrips.map(trip => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onPress={() => handleTripPress(trip)}
                  onDelete={() => handleDeleteTrip(trip.id)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      {Platform.OS !== 'web' && <BottomNavigation />}

      <IntroductionModal
        visible={showModal}
        onClose={handleGotIt}
        onGotIt={handleGotIt}
        title="My Trips"
        icon="airplane"
        description="View all your planned, active, and completed trips. Manage your itineraries and keep track of your travel adventures."
        features={[
          'View all your trips in one place',
          'See upcoming and past trips',
          'Manage trip details and itineraries',
          'Track your travel history',
        ]}
      />
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
  },
  innerContent: {
    padding: spacing.lg,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    ...typography.h2,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: spacing.xl,
    fontSize: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  loadingText: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: spacing.md,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  errorText: {
    ...typography.h3,
    color: '#FF6B6B',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  errorSubtext: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.sm,
  },
  retryButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    marginTop: spacing.xl,
  },
  emptyText: {
    ...typography.h3,
    color: '#FFFFFF',
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
    ...shadows.md,
  },
  createButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  tripsList: {
    gap: spacing.md,
  },
})
