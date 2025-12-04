import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native'

/**
 * Selection Card Component
 * Displays selected destination with actions
 */
export default function SelectionCard({
  destination,
  onCreateTrip,
  onViewDetails,
  onClear,
  style,
}) {
  if (!destination) return null

  const { city_name, name, country, flag, lat, lon } = destination
  const displayName = city_name || name || 'Unknown Location'
  const displayCountry = country || ''

  return (
    <Animated.View style={[styles.container, style]}>
      <LinearGradient
        colors={['#4A90E2', '#357ABD']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.content}>
          {/* Close button */}
          {onClear && (
            <TouchableOpacity
              onPress={onClear}
              style={styles.closeButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          )}

          {/* Location info */}
          <View style={styles.locationInfo}>
            <Text style={styles.flag}>{flag || '🌍'}</Text>
            <View style={styles.textContainer}>
              <Text style={styles.cityName} numberOfLines={1}>
                {displayName}
              </Text>
              {displayCountry && (
                <View style={styles.countryRow}>
                  <Ionicons name="location" size={14} color="#fff" />
                  <Text style={styles.country} numberOfLines={1}>
                    {displayCountry}
                  </Text>
                </View>
              )}
              {lat && lon && (
                <Text style={styles.coordinates}>
                  {lat.toFixed(4)}, {lon.toFixed(4)}
                </Text>
              )}
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            {onViewDetails && (
              <TouchableOpacity style={styles.secondaryButton} onPress={onViewDetails}>
                <Ionicons name="information-circle" size={18} color="#4A90E2" />
                <Text style={styles.secondaryButtonText}>Details</Text>
              </TouchableOpacity>
            )}
            {onCreateTrip && (
              <TouchableOpacity style={styles.primaryButton} onPress={onCreateTrip}>
                <Ionicons name="add-circle" size={18} color="#fff" />
                <Text style={styles.primaryButtonText}>Create Trip</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    ...(Platform.OS === 'android' && {
      elevation: 6,
    }),
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    }),
    ...(Platform.OS === 'web' && {
      boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
    }),
  },
  gradient: {
    padding: 20,
  },
  content: {
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  flag: {
    fontSize: 40,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  cityName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  country: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.95,
    marginLeft: 4,
  },
  coordinates: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'android' && {
      elevation: 2,
    }),
    ...(Platform.OS === 'ios' && {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    }),
    ...(Platform.OS === 'web' && {
      cursor: 'pointer',
      transition: 'opacity 0.2s',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    }),
  },
  primaryButtonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
  },
})
