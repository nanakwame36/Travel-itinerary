import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Platform,
  Alert,
} from 'react-native'

import DestinationCard from '../components/DestinationCard'
import QuickActionCard from '../components/QuickActionCard'
import SafeEmoji from '../components/SafeEmoji'
import SafeText from '../components/SafeText'
import SearchBar from '../components/SearchBar'
import SectionHeader from '../components/SectionHeader'
import TripCard from '../components/TripCard'
import { useAuth } from '../context/AuthContext'
import { useDestinations } from '../hooks/useDestinations'
import { useTrips } from '../hooks/useTrips'
import useTheme from '../hooks/useTheme'

export default function HomeScreenNew({ navigation }) {
  const { theme } = useTheme()
  const { user } = useAuth()
  const { destinations, loading: destinationsLoading } = useDestinations()
  const { trips, loading: tripsLoading, removeTrip } = useTrips(user?.id)
  const [selectedDestination, setSelectedDestination] = useState(null)

  const handleSearchSelect = destination => {
    setSelectedDestination(destination)
    // Navigate to create trip with destination pre-filled
    navigation.navigate('CreateTrip', { destination })
  }

  const handleCreateTrip = () => {
    navigation.navigate('CreateTrip')
  }

  const handleAIGenerator = () => {
    // TODO: Navigate to AI generator screen
    Alert.alert('Coming Soon', 'AI Trip Generator will be available soon!')
  }

  const handleDiscover = () => {
    navigation.navigate('Discover')
  }

  const handleDestinationPress = destination => {
    navigation.navigate('Discover', { destination })
  }

  const handleTripPress = trip => {
    navigation.navigate('Itinerary', { trip })
  }

  const handleDeleteTrip = tripId => {
    Alert.alert('Delete Trip', 'Are you sure you want to delete this trip?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => removeTrip(tripId),
      },
    ])
  }

  const handleSeeAllDestinations = () => {
    navigation.navigate('Discover')
  }

  const handleSeeAllTrips = () => {
    // TODO: Navigate to trips list screen
    Alert.alert('All Trips', 'Full trips list coming soon!')
  }

  const isWeb = Platform.OS === 'web'

  // Safety check: ensure theme and gradient exist
  const gradientColors = theme?.gradient || ['#1A1A1D', '#1A1A1D']
  
  return (
    <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
      <ScrollView style={[styles.container, { flex: 1, padding: 16 }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <SafeText style={styles.logo}>
              <SafeEmoji emoji="✈️" /> TravelAI
            </SafeText>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.profileButton}
          >
            <Ionicons name="person-circle-outline" size={32} color="#333" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <SearchBar
            onSelectDestination={handleSearchSelect}
            placeholder="Where do you want to go?"
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <QuickActionCard
            title="Create Trip"
            icon="add-circle"
            onPress={handleCreateTrip}
            gradient={['#4A90E2', '#357ABD']}
          />
          <QuickActionCard
            title="AI Generator"
            icon="sparkles"
            onPress={handleAIGenerator}
            gradient={['#FF6B6B', '#EE5A6F']}
          />
          <QuickActionCard
            title="Discover"
            icon="compass"
            onPress={handleDiscover}
            gradient={['#50C878', '#3FA863']}
          />
        </View>

        {/* Popular Destinations */}
        <View style={styles.section}>
          <SectionHeader
            title="Popular Destinations"
            onSeeAll={handleSeeAllDestinations}
          />
          {destinationsLoading ? (
            <SafeText style={styles.loadingText}>Loading destinations...</SafeText>
          ) : (
            <FlatList
              data={destinations}
              renderItem={({ item }) => (
                <DestinationCard
                  destination={item}
                  onPress={() => handleDestinationPress(item)}
                />
              )}
              keyExtractor={(item, index) => `${item.city_name || item.name}-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.destinationsList}
            />
          )}
        </View>

        {/* Saved Trips */}
        <View style={styles.section}>
          <SectionHeader
            title="Your Trips"
            onSeeAll={handleSeeAllTrips}
            showSeeAll={trips.length > 3}
          />
          {tripsLoading ? (
            <SafeText style={styles.loadingText}>Loading trips...</SafeText>
          ) : trips.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="airplane-outline" size={64} color="#ccc" />
              <SafeText style={styles.emptyText}>No trips yet</SafeText>
              <SafeText style={styles.emptySubtext}>
                Create your first trip to get started!
              </SafeText>
              <TouchableOpacity style={styles.emptyButton} onPress={handleCreateTrip}>
                <SafeText style={styles.emptyButtonText}>Create Your First Trip</SafeText>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={isWeb ? styles.tripsGrid : styles.tripsList}>
              {trips.slice(0, isWeb ? 6 : 3).map(trip => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onPress={() => handleTripPress(trip)}
                  onDelete={() => handleDeleteTrip(trip.id)}
                  style={isWeb ? styles.tripCardWeb : null}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  gradient: {
    flex: 1,
    paddingTop: Platform.OS === 'web' ? 20 : 40,
    paddingBottom: 40,
    minHeight: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  headerLeft: {
    flex: 1,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: -0.5,
  },
  profileButton: {
    padding: 4,
  },
  searchSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  destinationsList: {
    paddingHorizontal: 20,
  },
  tripsList: {
    paddingHorizontal: 20,
  },
  tripsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  tripCardWeb: {
    width: '48%',
    marginBottom: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: '#666',
    padding: 20,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginHorizontal: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})
