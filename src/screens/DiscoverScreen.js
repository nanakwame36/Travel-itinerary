import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native'

import { getPrebuiltItineraries } from '../api/prebuilt'
import DestinationCard from '../components/DestinationCard'
import InteractiveGlobe from '../components/InteractiveGlobe'
import SafeText from '../components/SafeText'
import SectionHeader from '../components/SectionHeader'
import SelectionCard from '../components/SelectionCard'
import { useDestinations } from '../hooks/useDestinations'
import useTheme from '../hooks/useTheme'
import { reverseGeocode } from '../services/geocodingService'

const VIEW_MODES = {
  GLOBE: 'globe',
  LIST: 'list',
}

export default function DiscoverScreen({ navigation, route }) {
  const { theme } = useTheme()
  const { destinations, loading } = useDestinations()
  const [prebuiltItineraries, setPrebuiltItineraries] = useState([])
  const [loadingPrebuilt, setLoadingPrebuilt] = useState(true)
  // Auto-default to List view on web (globe doesn't work on web)
  const [viewMode, setViewMode] = useState(
    Platform.OS === 'web' ? VIEW_MODES.LIST : VIEW_MODES.GLOBE
  )
  const [selectedDestination, setSelectedDestination] = useState(null)
  const [isGeocoding, setIsGeocoding] = useState(false)
  const fadeAnim = useState(new Animated.Value(0))[0]

  useEffect(() => {
    loadPrebuiltItineraries()
  }, [])

  useEffect(() => {
    // Animate selection card appearance
    if (selectedDestination) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start()
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start()
    }
  }, [selectedDestination])

  const loadPrebuiltItineraries = async () => {
    try {
      const data = await getPrebuiltItineraries()
      setPrebuiltItineraries(data)
    } catch (error) {
      console.error('Error loading prebuilt itineraries:', error)
    } finally {
      setLoadingPrebuilt(false)
    }
  }

  const handleGlobeLocationSelect = async location => {
    setIsGeocoding(true)
    try {
      // Reverse geocode to get city/country
      const geocoded = await reverseGeocode(location.lat, location.lon)
      setSelectedDestination(geocoded)
    } catch (error) {
      console.error('Geocoding error:', error)
      // Still set destination with coordinates
      setSelectedDestination({
        ...location,
        city_name: 'Unknown Location',
        country: '',
        flag: '🌍',
      })
    } finally {
      setIsGeocoding(false)
    }
  }

  const handleDestinationPress = destination => {
    navigation.navigate('CreateTrip', { destination })
  }

  const handleItineraryPress = itinerary => {
    navigation.navigate('Itinerary', { itinerary, isPrebuilt: true })
  }

  const handleCreateTrip = () => {
    if (selectedDestination) {
      navigation.navigate('CreateTrip', { destination: selectedDestination })
    }
  }

  const handleViewDetails = () => {
    if (selectedDestination) {
      // Navigate to destination details or search results
      navigation.navigate('Discover', { destination: selectedDestination })
    }
  }

  const handleClearSelection = () => {
    setSelectedDestination(null)
  }

  const renderViewToggle = () => (
    <View style={styles.viewToggle}>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          viewMode === VIEW_MODES.GLOBE && styles.toggleButtonActive,
        ]}
        onPress={() => setViewMode(VIEW_MODES.GLOBE)}
      >
        <Ionicons
          name="globe"
          size={20}
          color={viewMode === VIEW_MODES.GLOBE ? '#fff' : '#666'}
        />
        <SafeText
          style={[
            styles.toggleText,
            viewMode === VIEW_MODES.GLOBE && styles.toggleTextActive,
          ]}
        >
          Globe
        </SafeText>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          viewMode === VIEW_MODES.LIST && styles.toggleButtonActive,
        ]}
        onPress={() => setViewMode(VIEW_MODES.LIST)}
      >
        <Ionicons
          name="grid"
          size={20}
          color={viewMode === VIEW_MODES.LIST ? '#fff' : '#666'}
        />
        <SafeText
          style={[
            styles.toggleText,
            viewMode === VIEW_MODES.LIST && styles.toggleTextActive,
          ]}
        >
          List
        </SafeText>
      </TouchableOpacity>
    </View>
  )

  return (
    <LinearGradient colors={theme.gradient} style={{ flex: 1 }}>
      <ScrollView style={[styles.container, { flex: 1, padding: 16 }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <SafeText style={styles.title}>Discover</SafeText>
          <SafeText style={styles.subtitle}>Explore destinations worldwide</SafeText>
        </View>

        {/* View Toggle */}
        {renderViewToggle()}

        {/* Globe View */}
        {viewMode === VIEW_MODES.GLOBE && (
          <View style={styles.globeSection}>
            <InteractiveGlobe
              onLocationSelect={handleGlobeLocationSelect}
              showPopularPins={true}
              popularDestinations={destinations}
              initialRegion={{
                latitude: 20,
                longitude: 0,
                latitudeDelta: 100,
                longitudeDelta: 100,
              }}
              style={styles.globe}
            />

            {/* Selection Card */}
            {selectedDestination && (
              <Animated.View style={{ opacity: fadeAnim }}>
                <SelectionCard
                  destination={selectedDestination}
                  onCreateTrip={handleCreateTrip}
                  onViewDetails={handleViewDetails}
                  onClear={handleClearSelection}
                />
              </Animated.View>
            )}
          </View>
        )}

        {/* List View */}
        {viewMode === VIEW_MODES.LIST && (
          <View style={styles.listSection}>
            <SectionHeader title="All Destinations" showSeeAll={false} />
            {loading ? (
              <SafeText style={styles.loadingText}>Loading...</SafeText>
            ) : (
              <FlatList
                data={destinations}
                renderItem={({ item }) => (
                  <DestinationCard
                    destination={item}
                    onPress={() => handleDestinationPress(item)}
                    style={styles.destinationCard}
                  />
                )}
                keyExtractor={(item, index) => `${item.city_name || item.name}-${index}`}
                numColumns={2}
                scrollEnabled={false}
                columnWrapperStyle={styles.destinationRow}
              />
            )}
          </View>
        )}

        {/* Popular Destinations (always shown) */}
        <View style={styles.section}>
          <SectionHeader title="Popular Destinations" showSeeAll={false} />
          {loading ? (
            <SafeText style={styles.loadingText}>Loading...</SafeText>
          ) : (
            <FlatList
              data={destinations.slice(0, 6)}
              renderItem={({ item }) => (
                <DestinationCard
                  destination={item}
                  onPress={() => handleDestinationPress(item)}
                  style={styles.destinationCard}
                />
              )}
              keyExtractor={(item, index) => `${item.city_name || item.name}-${index}`}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={styles.destinationRow}
            />
          )}
        </View>

        {/* Prebuilt Itineraries */}
        <View style={styles.section}>
          <SectionHeader title="Prebuilt Itineraries" showSeeAll={false} />
          {loadingPrebuilt ? (
            <SafeText style={styles.loadingText}>Loading...</SafeText>
          ) : (
            <View>
              {prebuiltItineraries.map(itinerary => (
                <TouchableOpacity
                  key={itinerary.id}
                  onPress={() => handleItineraryPress(itinerary)}
                  style={styles.itineraryCard}
                >
                  <View style={styles.itineraryHeader}>
                    <SafeText style={styles.itineraryTitle}>{itinerary.title}</SafeText>
                    <SafeText style={styles.itineraryDuration}>
                      {itinerary.duration_days} days
                    </SafeText>
                  </View>
                  <SafeText style={styles.itineraryDescription}>
                    {itinerary.description}
                  </SafeText>
                  <View style={styles.itineraryFooter}>
                    <Ionicons name="location" size={16} color="#4A90E2" />
                    <SafeText style={styles.itineraryDestination}>
                      {itinerary.destination}
                    </SafeText>
                  </View>
                </TouchableOpacity>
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
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  viewToggle: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#4A90E2',
  },
  toggleText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  toggleTextActive: {
    color: '#fff',
  },
  globeSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  globe: {
    marginBottom: 16,
  },
  listSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  destinationRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  destinationCard: {
    width: '48%',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  loadingText: {
    textAlign: 'center',
    color: '#666',
    padding: 20,
  },
  itineraryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  itineraryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itineraryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  itineraryDuration: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  itineraryDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  itineraryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itineraryDestination: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
    marginLeft: 6,
  },
  webGlobeNotice: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  webGlobeText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
    lineHeight: 20,
  },
  switchButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  switchButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
})
