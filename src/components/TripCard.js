import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Pressable,
} from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'

import { getDestinationImage } from '../api/images'
import useTheme from '../hooks/useTheme'
import { useHoverSpring } from '../motion/useHoverSpring'
import { usePressSpring } from '../motion/usePressSpring'
import { useTiltMotion } from '../motion/useTiltMotion'
import { useCardTilt } from '../motion/useCardTilt'
import { useLift } from '../motion/useLift'
import { glowStyle } from '../theme/glow'
import { handleImageError } from '../utils/unsplash'
import AnimatedImage from './AnimatedImage'

import SafeText from './SafeText'


/**
 * Generate Unsplash image URL for a destination
 * Uses a deterministic approach based on destination name
 */
const getDestinationImageUrl = destination => {
  if (!destination) return null

  // Extract city name from destination (handle formats like "Paris, France" or just "Paris")
  // Also handle lowercase and normalize
  const cityName = destination.split(',')[0].trim()
  const normalizedCity =
    cityName.charAt(0).toUpperCase() + cityName.slice(1).toLowerCase()

  // Map of known destinations to their Unsplash photo IDs
  const destinationImages = {
    Paris: '1502602898657-3e91760cbb34',
    'New york': '1496442226666-8d4d0e62e6e9',
    'New York': '1496442226666-8d4d0e62e6e9',
    Tokyo: '1540959733332-eab4deabeeaf',
    Dubai: '1512453979798-5ea266f8880c',
    Toronto: '1533929736458-ca588d08c8be',
    Accra: '1578662996442-48f60103fc96',
    London: '1513635269975-59663e0e5c8f',
    Rome: '1529264978354-7c3a3c5d0e3b',
    Barcelona: '1539037116277-4b208788c4e7',
    Amsterdam: '1534351590666-9e5715a9b5d6',
    Berlin: '1551884170-9c0c0c0c0c0c',
    Sydney: '1506905925346-21bda4d32df4',
    Bangkok: '1552465011-b64b85d0e3b5',
    Singapore: '1525625293379-b092c5f8a853',
    'Hong kong': '1547036967-23d11aacaee0',
    'Hong Kong': '1547036967-23d11aacaee0',
    Istanbul: '1524231757912-21f4fe3a47a0',
    Cairo: '1572252009286-26888c578e88',
    Mumbai: '1582979511883-9c8c8c8c8c8c',
    Bali: '1518548419970-58e3b2b0d8b9',
    France: '1502602898657-3e91760cbb34', // Use Paris image for France
    'United states': '1496442226666-8d4d0e62e6e9', // Use NYC image for USA
    'United States': '1496442226666-8d4d0e62e6e9',
    USA: '1496442226666-8d4d0e62e6e9',
  }

  // Try exact match first
  let photoId = destinationImages[cityName] || destinationImages[normalizedCity]

  // Try case-insensitive match
  if (!photoId) {
    const lowerCity = cityName.toLowerCase()
    for (const [key, value] of Object.entries(destinationImages)) {
      if (key.toLowerCase() === lowerCity) {
        photoId = value
        break
      }
    }
  }

  if (photoId) {
    return `https://images.unsplash.com/photo-${photoId}?w=800&h=600&fit=crop&q=80`
  }

  // Fallback: Use a hash-based approach for unknown destinations
  // This creates a consistent image for the same destination name
  const hash = cityName
    .toLowerCase()
    .split('')
    .reduce((acc, char) => {
      return (acc << 5) - acc + char.charCodeAt(0)
    }, 0)

  // Use a collection of travel photos and cycle through them based on hash
  const fallbackPhotos = [
    '1488646953014-85cb44e25828', // Generic travel
    '1506905925346-21bda4d32df4', // Cityscape
    '1513635269975-59663e0e5c8f', // Urban
    '1529264978354-7c3a3c5d0e3b', // Architecture
    '1539037116277-4b208788c4e7', // Landscape
    '1512453979798-5ea266f8880c', // Modern city
    '1540959733332-eab4deabeeaf', // Asian city
  ]

  const selectedPhoto = fallbackPhotos[Math.abs(hash) % fallbackPhotos.length]
  return `https://images.unsplash.com/photo-${selectedPhoto}?w=800&h=600&fit=crop&q=80`
}

export default function TripCard({ trip, onPress, onDelete }) {
  const { theme } = useTheme()
  const { animatedStyle: hoverStyle, onHoverIn, onHoverOut } = useHoverSpring()
  const { animatedStyle: pressStyle, pressIn, pressOut } = usePressSpring()
  const tiltStyle = useTiltMotion(5)
  const cardTilt = useCardTilt()
  const lift = useLift()
  const [imageUrl, setImageUrl] = useState(null)
  const [imageLoading, setImageLoading] = useState(true)
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imgSrc, setImgSrc] = useState(null)
  const [fallback, setFallback] = useState(false)
  const imageUrlRef = useRef(null)

  useEffect(() => {
    // Determine the URL to use
    let newUrl = null

    if (trip.cover_image_url) {
      newUrl = trip.cover_image_url
    } else if (trip.destination) {
      // First try the hardcoded mapping (fast, no API call)
      newUrl = getDestinationImageUrl(trip.destination)

      // If no hardcoded image, fetch from API (async with caching)
      if (!newUrl) {
        // Preload image for better UX
        getDestinationImage(trip.destination)
          .then(apiUrl => {
            if (apiUrl && apiUrl !== imageUrlRef.current) {
              // Preload image on web for instant display
              if (Platform.OS === 'web' && typeof window !== 'undefined') {
                const img = new window.Image()
                img.onload = () => {
                  imageUrlRef.current = apiUrl
                  setImageUrl(apiUrl)
                  setImageLoaded(false)
                  setImageError(false)
                  setImageLoading(true)
                }
                img.onerror = () => {
                  // If preload fails, still try to show it (might be CORS issue)
                  imageUrlRef.current = apiUrl
                  setImageUrl(apiUrl)
                  setImageLoaded(false)
                  setImageError(false)
                  setImageLoading(true)
                }
                img.src = apiUrl
              } else {
                imageUrlRef.current = apiUrl
                setImageUrl(apiUrl)
                setImageLoaded(false)
                setImageError(false)
                setImageLoading(true)
              }
            }
          })
          .catch(() => {
            // If API fails, use fallback
            const fallbackUrl = getDestinationImageUrl(trip.destination)
            if (fallbackUrl && fallbackUrl !== imageUrlRef.current) {
              imageUrlRef.current = fallbackUrl
              setImageUrl(fallbackUrl)
              setImageLoaded(false)
              setImageError(false)
              setImageLoading(true)
            } else {
              setImageError(true)
              setImageLoading(false)
            }
          })
        return // Don't set state yet, wait for API response
      }
    }

    // Only update if URL actually changed to prevent infinite loops
    if (newUrl !== imageUrlRef.current) {
      imageUrlRef.current = newUrl
      // Batch state updates
      requestAnimationFrame(() => {
        setImageUrl(newUrl)
        setImgSrc(newUrl ? { uri: newUrl } : null)
        setImageLoaded(false)
        setImageError(!newUrl)
        setImageLoading(!!newUrl)
      })
    }
  }, [trip.cover_image_url, trip.destination])

  const formatDate = dateString => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).replace(/\./g, '') // Remove periods
  }

  const calculateDays = (start, end) => {
    if (!start || !end) return 0
    const startDate = new Date(start)
    const endDate = new Date(end)
    const diffTime = Math.abs(endDate - startDate)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays + 1
  }

  return (
    <Animated.View
      style={[hoverStyle, pressStyle, tiltStyle]}
      onMouseEnter={onHoverIn}
      onMouseLeave={onHoverOut}
    >
      <View
        onTouchMove={(e) => {
          const { width = 300, height = 200 } = e.nativeEvent.target?.getBoundingClientRect?.() || {}
          cardTilt.onTouchMove(
            e.nativeEvent.locationX,
            e.nativeEvent.locationY,
            width,
            height
          )
        }}
        onTouchEnd={cardTilt.reset}
      >
        <Animated.View style={[cardTilt.style, lift.style]}>
          <Pressable
            style={[
              styles.card,
              {
                backgroundColor: theme.palette.card,
                borderColor: theme.palette.border,
                borderWidth: 1,
                borderRadius: 16,
              },
              glowStyle(theme, 1.3),
            ]}
            onPress={onPress}
            onPressIn={() => {
              pressIn()
              lift.onPressIn()
            }}
            onPressOut={() => {
              pressOut()
              lift.onPressOut()
            }}
          >
      {imgSrc && !imageError ? (
        <View style={styles.imageContainer}>
          <AnimatedImage
            source={imgSrc}
            style={[
              styles.coverImage,
              imageLoaded ? styles.imageLoaded : styles.imageLoading,
              {
                width: '100%',
                height: 180,
                borderRadius: 16,
                backgroundColor: '#1A1A1D',
              },
            ]}
            resizeMode="cover"
            onLoadStart={() => {
              if (!imageLoaded) {
                setImageLoading(true)
              }
            }}
            onLoad={() => {
              setImageLoaded(true)
              setImageLoading(false)
            }}
            onError={() => {
              setFallback(true)
              handleImageError(setImgSrc, trip.tripType || 'travel')()
            }}
          />
          {fallback && (
            <View
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 16,
                backgroundColor: '#222',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="image" size={32} color="#666" />
            </View>
          )}
          {imageLoading && !imageLoaded && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="small" color="#fff" />
            </View>
          )}
        </View>
      ) : (
        <View style={styles.placeholderImage}>
          <Ionicons name="airplane" size={40} color="#ccc" />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleSection}>
            <SafeText style={styles.tripName} numberOfLines={1}>
              {trip.title}
            </SafeText>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={16} color="#4A90E2" />
              <SafeText style={styles.destination} numberOfLines={1}>
                {trip.destination}
              </SafeText>
            </View>
          </View>
          {onDelete && (
            <TouchableOpacity
              onPress={e => {
                e.stopPropagation()
                onDelete()
              }}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={20} color="#ff4444" />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.footer}>
          <View style={styles.dateInfo}>
            <Ionicons name="calendar-outline" size={14} color="#666" />
            {trip.start_date && trip.end_date ? (
              <SafeText style={styles.dateText}>
                {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
              </SafeText>
            ) : (
              <SafeText style={styles.dateText}>No dates set</SafeText>
            )}
          </View>
          <View style={styles.activityCount}>
            <Ionicons name="list-outline" size={14} color="#666" />
            <SafeText style={styles.countText}>
              {trip.activities?.length || 0} activities
            </SafeText>
          </View>
        </View>
      </View>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  coverImage: {
    width: '100%',
    height: 180,
  },
  imageLoading: {
    opacity: 0,
  },
  imageLoaded: {
    opacity: 1,
  },
  imageContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
  },
  placeholderImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleSection: {
    flex: 1,
    marginRight: 8,
  },
  tripName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  destination: {
    fontSize: 14,
    color: '#4A90E2',
    marginLeft: 4,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  activityCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
})
