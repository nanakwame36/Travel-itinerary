/**
 * Web fallback for InteractiveGlobe
 * react-map-gl is not compatible with Expo web bundler
 * This file is used automatically on web platform
 */
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View, StyleSheet, Text } from 'react-native'

export default function InteractiveGlobe({
  onLocationSelect,
  showPopularPins = true,
  popularDestinations = [],
  initialRegion,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.fallbackContent}>
        <Ionicons name="globe" size={64} color="#4A90E2" />
        <Text style={styles.fallbackTitle}>Interactive Globe</Text>
        <Text style={styles.fallbackText}>Globe view is available on mobile devices</Text>
        <Text style={styles.fallbackSubtext}>
          Use the List view or try on iOS/Android for the full interactive globe
          experience
        </Text>
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color="#4A90E2" />
          <Text style={styles.infoText}>
            On mobile, you can tap anywhere on the globe to explore destinations!
          </Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 400,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackContent: {
    alignItems: 'center',
    padding: 40,
    maxWidth: 400,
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
    lineHeight: 24,
  },
  fallbackSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    alignItems: 'flex-start',
  },
  infoText: {
    fontSize: 14,
    color: '#4A90E2',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
})
