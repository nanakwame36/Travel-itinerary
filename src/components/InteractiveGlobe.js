import { Ionicons } from '@expo/vector-icons'
import React, { useState, useRef } from 'react'
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Platform,
} from 'react-native'

// Import MapView only on native platforms
// On web, this file won't be used (InteractiveGlobe.web.js will be used instead)
const MapView = require('react-native-maps').default
const Marker = require('react-native-maps').Marker
const PROVIDER_GOOGLE = require('react-native-maps').PROVIDER_GOOGLE

/**
 * Interactive Globe Component
 * Allows users to tap anywhere on the globe to select a destination
 */
export default function InteractiveGlobe({
  onLocationSelect,
  showPopularPins = true,
  popularDestinations = [],
  initialRegion = {
    latitude: 20,
    longitude: 0,
    latitudeDelta: 100,
    longitudeDelta: 100,
  },
  style,
}) {
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const mapRef = useRef(null)

  const handleMapPress = async event => {
    const { latitude, longitude } = event.nativeEvent.coordinate

    setIsLoading(true)
    setSelectedLocation({ latitude, longitude })

    // Call parent callback with coordinates
    if (onLocationSelect) {
      onLocationSelect({
        lat: latitude,
        lon: longitude,
        // City/country will be resolved via reverse geocoding in parent
      })
    }

    setIsLoading(false)
  }

  const handleMarkerPress = destination => {
    if (onLocationSelect) {
      onLocationSelect({
        lat: destination.lat,
        lon: destination.lon,
        city_name: destination.city_name || destination.name,
        country: destination.country,
        country_code: destination.country_code,
        flag: destination.flag,
      })
    }
  }

  // This component should only be used on native platforms
  // Web will automatically use InteractiveGlobe.web.js

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={mapRef}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        style={styles.map}
        initialRegion={initialRegion}
        onPress={handleMapPress}
        mapType="standard"
        showsUserLocation={false}
        showsCompass={false}
        showsScale={false}
        toolbarEnabled={false}
        rotateEnabled={true}
        scrollEnabled={true}
        zoomEnabled={true}
        pitchEnabled={true}
        mapPadding={{ top: 0, right: 0, bottom: 0, left: 0 }}
      >
        {/* Selected location marker */}
        {selectedLocation && (
          <Marker
            coordinate={selectedLocation}
            title="Selected Location"
            pinColor="#4A90E2"
          >
            <View style={styles.selectedMarker}>
              <Ionicons name="location" size={32} color="#4A90E2" />
            </View>
          </Marker>
        )}

        {/* Popular destination pins */}
        {showPopularPins &&
          popularDestinations.map((destination, index) => {
            if (!destination.lat || !destination.lon) return null
            return (
              <Marker
                key={`${destination.city_name || destination.name}-${index}`}
                coordinate={{
                  latitude: destination.lat,
                  longitude: destination.lon,
                }}
                title={destination.city_name || destination.name}
                description={destination.country}
                onPress={() => handleMarkerPress(destination)}
              >
                <View style={styles.popularMarker}>
                  <Text style={styles.markerFlag}>{destination.flag || '📍'}</Text>
                </View>
              </Marker>
            )
          })}
      </MapView>

      {/* Loading overlay */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Finding location...</Text>
        </View>
      )}

      {/* Instructions overlay */}
      {!selectedLocation && (
        <View style={styles.instructionsOverlay}>
          <View style={styles.instructionsCard}>
            <Ionicons name="hand-left-outline" size={24} color="#4A90E2" />
            <Text style={styles.instructionsText}>
              Tap anywhere on the globe to explore
            </Text>
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 400,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#e0e0e0',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  selectedMarker: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  popularMarker: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 4,
    borderWidth: 2,
    borderColor: '#4A90E2',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  markerFlag: {
    fontSize: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  instructionsOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  instructionsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  instructionsText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  webFallback: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  fallbackContent: {
    alignItems: 'center',
    padding: 40,
  },
  fallbackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  fallbackText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  fallbackSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
})
