import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
} from 'react-native'

import DashboardStats from '../components/DashboardStats'
import SafeText from '../components/SafeText'
import TripCard from '../components/TripCard'
import useTheme from '../hooks/useTheme'
import { tripAPI } from '../utils/api'

export default function HomeScreen({ navigation }) {
  const { theme } = useTheme()
  const [trips, setTrips] = useState([])
  
  // Safety check: ensure theme and gradient exist
  const gradientColors = theme?.gradient || ['#1A1A1D', '#1A1A1D']

  const loadTripsData = useCallback(async () => {
    try {
      const loadedTrips = await tripAPI.getAll()
      setTrips(loadedTrips)
    } catch (error) {
      console.error('Error loading trips:', error)
      Alert.alert('Error', 'Failed to load trips. Please check your connection.')
    }
  }, [])

  useEffect(() => {
    // Defer to avoid setState in effect
    setTimeout(() => {
      loadTripsData()
    }, 0)
  }, [loadTripsData])

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadTripsData()
    })
    return unsubscribe
  }, [navigation, loadTripsData])

  const handleDeleteTrip = tripId => {
    Alert.alert('Delete Trip', 'Are you sure you want to delete this trip?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await tripAPI.delete(tripId)
            const updatedTrips = trips.filter(trip => trip._id !== tripId)
            setTrips(updatedTrips)
          } catch (error) {
            console.error('Error deleting trip:', error)
            Alert.alert('Error', 'Failed to delete trip. Please try again.')
          }
        },
      },
    ])
  }

  const renderTrip = ({ item }) => (
    <TripCard
      trip={item}
      onPress={() => navigation.navigate('TripDetail', { trip: item })}
      onDelete={() => handleDeleteTrip(item._id)}
    />
  )

  const isWeb = Platform.OS === 'web'
  const sortedTrips = [...trips].sort((a, b) => {
    // Sort by createdAt if available, otherwise by _id (MongoDB ObjectId contains timestamp)
    const dateA = a.createdAt ? new Date(a.createdAt) : new Date()
    const dateB = b.createdAt ? new Date(b.createdAt) : new Date()
    return dateB - dateA
  })

  if (isWeb) {
    // Web Dashboard Layout
    return (
      <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
        <ScrollView style={[styles.container, { backgroundColor: 'transparent' }]}>
        <View style={styles.webContainer}>
          <View style={styles.statsSection}>
            <DashboardStats trips={trips} />
          </View>

          <View style={styles.headerSection}>
            <SafeText style={[styles.sectionTitle, { color: theme.palette.text }]}>My Trips</SafeText>
            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: theme.palette.primary }]}
              onPress={() => navigation.navigate('CreateTrip')}
            >
              <Ionicons name="add" size={20} color="#fff" style={{ marginRight: 8 }} />
              <SafeText style={styles.createButtonText}>New Trip</SafeText>
            </TouchableOpacity>
          </View>

          {trips.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="airplane-outline" size={80} color={theme.palette.textSecondary} />
              <SafeText style={[styles.emptyText, { color: theme.palette.text }]}>No trips yet</SafeText>
              <SafeText style={[styles.emptySubtext, { color: theme.palette.textSecondary }]}>
                Create your first travel itinerary!
              </SafeText>
              <TouchableOpacity
                style={[styles.emptyCreateButton, { backgroundColor: theme.palette.primary }]}
                onPress={() => navigation.navigate('CreateTrip')}
              >
                <SafeText style={styles.emptyCreateButtonText}>
                  Create Your First Trip
                </SafeText>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {sortedTrips.map(trip => (
                <View key={trip.id} style={styles.gridItem}>
                  <TripCard
                    trip={trip}
                    onPress={() => navigation.navigate('TripDetail', { trip })}
                    onDelete={() => handleDeleteTrip(trip.id)}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
        </ScrollView>
      </LinearGradient>
    )
  }

  // Mobile Layout
  return (
    <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: 'transparent' }]}>
      {trips.length > 0 && (
        <View style={styles.statsSectionMobile}>
          <DashboardStats trips={trips} />
        </View>
      )}
      {trips.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="airplane-outline" size={80} color={theme.palette.textSecondary} />
          <SafeText style={[styles.emptyText, { color: theme.palette.text }]}>No trips yet</SafeText>
          <SafeText style={[styles.emptySubtext, { color: theme.palette.textSecondary }]}>
            Create your first travel itinerary!
          </SafeText>
        </View>
      ) : (
        <FlatList
          data={sortedTrips}
          renderItem={renderTrip}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
        />
      )}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.palette.primary }]}
        onPress={() => navigation.navigate('CreateTrip')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webContainer: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
  },
  statsSection: {
    marginBottom: 24,
  },
  statsSectionMobile: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    ...(Platform.OS === 'web' && {
      cursor: 'pointer',
      transition: 'opacity 0.2s',
    }),
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  gridItem: {
    width: Platform.OS === 'web' ? '32%' : '100%',
    paddingHorizontal: 8,
    marginBottom: 16,
    minWidth: Platform.OS === 'web' ? 280 : '100%',
  },
  list: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    minHeight: 400,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyCreateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    ...(Platform.OS === 'web' && {
      cursor: 'pointer',
      transition: 'opacity 0.2s',
    }),
  },
  emptyCreateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    ...(Platform.OS === 'android' && {
      elevation: 5,
    }),
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    }),
    ...(Platform.OS === 'web' && {
      cursor: 'pointer',
      transition: 'transform 0.2s',
    }),
  },
})
