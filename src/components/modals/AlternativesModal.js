import React, { useEffect, useState } from 'react'
import { View, ScrollView, TouchableOpacity, Image, ActivityIndicator, Modal, Platform } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Ionicons } from '@expo/vector-icons'

import SafeText from '../SafeText'
import useTheme from '../../hooks/useTheme'
import { spacing } from '../../theme/spacing'
import { typography } from '../../theme/typography'
import { glassmorphismStyle } from '../../utils/glassmorphism'
import { getQuickSuggestions } from '../../api/destinations'
import { applyAlternativeChange } from '../../api/adaptive'
import { searchDestinations } from '../../api/destinations'
import { handleImageError } from '../../utils/unsplash'

// Cross-platform storage helper (works on web and mobile)
const getStorage = () => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    return {
      getItem: key => Promise.resolve(window.localStorage.getItem(key)),
      setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
      removeItem: key => Promise.resolve(window.localStorage.removeItem(key)),
    }
  }
  return AsyncStorage
}

const storage = getStorage()

// Helper function to get persistent cache (async, works on web and mobile)
const getCache = async (key) => {
  try {
    const cached = await storage.getItem(key)
    if (cached) {
      const parsed = JSON.parse(cached)
      // Check if cache is still valid (24 hours)
      if (parsed.timestamp && Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000) {
        return parsed.data
      }
    }
  } catch (e) {
    console.error('[AlternativesModal] Cache read error:', e)
  }
  return null
}

// Helper function to set persistent cache (async, works on web and mobile)
const setCache = async (key, data) => {
  try {
    await storage.setItem(key, JSON.stringify({
      data,
      timestamp: Date.now(),
    }))
  } catch (e) {
    console.error('[AlternativesModal] Cache write error:', e)
  }
}

// Helper function to get/set session cache (web only, for force refresh tracking)
const getSessionCache = (key) => {
  if (Platform.OS === 'web' && typeof sessionStorage !== 'undefined') {
    return sessionStorage.getItem(key)
  }
  return null
}

const setSessionCache = (key, value) => {
  if (Platform.OS === 'web' && typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem(key, value)
  }
}

// Generate fallback alternatives based on destination
const generateFallbackAlternatives = (destination, lat, lon) => {
  const destLower = (destination || '').toLowerCase()
  const fallbacks = [
    {
      title: 'Explore Local Attractions',
      category: 'Sightseeing',
      image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400',
      rating: 4.5,
      distance: 0.5,
      location: { lat, lon },
      source: 'fallback',
    },
    {
      title: 'Try Local Cuisine',
      category: 'Dining',
      image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
      rating: 4.3,
      distance: 1.0,
      location: { lat, lon },
      source: 'fallback',
    },
    {
      title: 'Visit Museums & Culture',
      category: 'Culture',
      image: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?w=400',
      rating: 4.4,
      distance: 1.5,
      location: { lat, lon },
      source: 'fallback',
    },
    {
      title: 'Local Markets & Shopping',
      category: 'Shopping',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
      rating: 4.2,
      distance: 2.0,
      location: { lat, lon },
      source: 'fallback',
    },
    {
      title: 'Parks & Outdoor Activities',
      category: 'Outdoor',
      image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400',
      rating: 4.6,
      distance: 2.5,
      location: { lat, lon },
      source: 'fallback',
    },
  ]
  
  // Add destination-specific alternatives
  if (destLower.includes('paris')) {
    fallbacks.push({
      title: 'Eiffel Tower Visit',
      category: 'Landmark',
      image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=400',
      rating: 4.8,
      distance: 0.3,
      location: { lat: 48.8584, lon: 2.2945 },
      source: 'fallback',
    })
  }
  
  return fallbacks
}

// Helper component for alternative item with image error handling
function AlternativeItem({ item, theme, spacing, typography, onSelect }) {
  const [imgSrc, setImgSrc] = useState(item.image ? { uri: item.image } : null)

  return (
    <View
      style={[
        {
          borderRadius: 16,
          padding: spacing.md,
          marginBottom: spacing.md,
        },
        glassmorphismStyle(theme, 0.1),
      ]}
    >
      {imgSrc && (
        <Image
          source={imgSrc}
          style={{ width: '100%', height: 160, borderRadius: 12, marginBottom: spacing.sm }}
          resizeMode="cover"
          onError={handleImageError(setImgSrc, item.category?.toLowerCase() || 'travel')}
        />
      )}

      <SafeText style={{ ...typography.h3, color: theme.palette.text, marginBottom: spacing.xs }}>
        {item.title}
      </SafeText>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
        <SafeText style={{ ...typography.small, color: theme.palette.textSecondary }}>
          {item.category || 'Activity'}
        </SafeText>
        {item.distance !== undefined && (
          <SafeText style={{ ...typography.small, color: theme.palette.textSecondary, marginLeft: spacing.sm }}>
            • {item.distance.toFixed(1)} km away
          </SafeText>
        )}
        {item.rating && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: spacing.sm }}>
            <Ionicons name="star" size={12} color="#FFD700" />
            <SafeText style={{ ...typography.small, color: theme.palette.textSecondary, marginLeft: 2 }}>
              {item.rating.toFixed(1)}
            </SafeText>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: theme.palette.primary,
          padding: spacing.md,
          borderRadius: 12,
          marginTop: spacing.sm,
        }}
        onPress={() => onSelect(item)}
      >
        <SafeText style={{ color: '#fff', textAlign: 'center', fontWeight: '600' }}>
          Replace Activity
        </SafeText>
      </TouchableOpacity>
    </View>
  )
}

export default function AlternativesModal({ visible, onClose, alert, trip, onApplied }) {
  const { theme } = useTheme()
  const [loading, setLoading] = useState(true)
  const [alternatives, setAlternatives] = useState([])

  useEffect(() => {
    if (!alert || !visible) {
      setAlternatives([])
      setLoading(false)
      return
    }

    let isCancelled = false

    async function load() {
      setLoading(true)
      const results = []

      // Try to get activity from multiple possible locations
      let activity = alert?.activity || alert?.suggested_changes?.affectedActivities?.[0]

      // If no activity OR activity has no location, try to get coordinates from trip destination
      const needsLocation = !activity || !activity.location
      
      if (needsLocation && trip?.destination) {
        // First, try to use trip's existing coordinates if available
        let lat = null
        let lon = null
        
        if (trip.lat && trip.lon) {
          lat = parseFloat(trip.lat)
          lon = parseFloat(trip.lon)
          console.log('[AlternativesModal] Using trip coordinates:', lat, lon)
        } else if (trip.coordinates?.lat && trip.coordinates?.lon) {
          lat = parseFloat(trip.coordinates.lat)
          lon = parseFloat(trip.coordinates.lon)
          console.log('[AlternativesModal] Using trip coordinates from nested object:', lat, lon)
        }
        
        // If no trip coordinates, try geocoding the destination
        if (!lat || !lon) {
          try {
            console.log('[AlternativesModal] No trip coordinates, geocoding destination:', trip.destination)
            const destinations = await searchDestinations(trip.destination, { limit: 1 })
            console.log('[AlternativesModal] Geocoding result:', destinations)
            
            if (destinations && destinations.length > 0) {
              const dest = destinations[0]
              lat = dest.lat || dest.coordinates?.lat
              lon = dest.lon || dest.coordinates?.lon
              
              if (lat && lon) {
                lat = parseFloat(lat)
                lon = parseFloat(lon)
                console.log('[AlternativesModal] Got coordinates from geocoding:', lat, lon)
              } else {
                console.warn('[AlternativesModal] Destination found but no coordinates:', dest)
              }
            } else {
              console.warn('[AlternativesModal] No destinations found for:', trip.destination)
            }
          } catch (error) {
            console.error('[AlternativesModal] Error geocoding destination:', error)
          }
        }
        
        // Fallback: Use hardcoded coordinates for common destinations
        if (!lat || !lon || isNaN(lat) || isNaN(lon)) {
          const commonDestinations = {
            'paris': { lat: 48.8566, lon: 2.3522 },
            'paris, france': { lat: 48.8566, lon: 2.3522 },
            'tokyo': { lat: 35.6762, lon: 139.6503 },
            'tokyo, japan': { lat: 35.6762, lon: 139.6503 },
            'london': { lat: 51.5074, lon: -0.1278 },
            'london, uk': { lat: 51.5074, lon: -0.1278 },
            'new york': { lat: 40.7128, lon: -74.0060 },
            'new york, usa': { lat: 40.7128, lon: -74.0060 },
            'rome': { lat: 41.9028, lon: 12.4964 },
            'rome, italy': { lat: 41.9028, lon: 12.4964 },
            'barcelona': { lat: 41.3851, lon: 2.1734 },
            'barcelona, spain': { lat: 41.3851, lon: 2.1734 },
            'istanbul': { lat: 41.0082, lon: 28.9784 },
            'istanbul, turkey': { lat: 41.0082, lon: 28.9784 },
          }
          
          const destKey = trip.destination.toLowerCase().trim()
          const fallback = commonDestinations[destKey]
          
          if (fallback) {
            lat = fallback.lat
            lon = fallback.lon
            console.log('[AlternativesModal] Using fallback coordinates for:', trip.destination, lat, lon)
          } else {
            console.warn('[AlternativesModal] No coordinates available for:', trip.destination)
          }
        }
        
        // Create or update activity object with coordinates
        if (lat && lon && !isNaN(lat) && !isNaN(lon)) {
          if (activity) {
            // Merge location into existing activity
            activity = {
              ...activity,
              location: {
                lat,
                lon,
              },
              title: activity.activityName || activity.title || trip.destination,
            }
            console.log('[AlternativesModal] Added location to existing activity:', lat, lon)
          } else {
            // Create new activity object
            activity = {
              location: {
                lat,
                lon,
              },
              title: trip.destination,
            }
            console.log('[AlternativesModal] Created activity with coordinates:', lat, lon)
          }
        }
      }

      if (!activity || !activity.location) {
        console.log('[AlternativesModal] No activity or location data available', {
          hasActivity: !!activity,
          hasLocation: !!activity?.location,
          activity,
        })
        setLoading(false)
        return
      }

      const location = activity.location
      const lat = location.lat || location.latitude
      const lon = location.lon || location.longitude

      if (!lat || !lon || isNaN(lat) || isNaN(lon)) {
        console.log('[AlternativesModal] Invalid coordinates:', { lat, lon, location })
        setLoading(false)
        return
      }

      try {
        // Create activity object with location for fetching alternatives
        const activityWithLocation = {
          location: { lat, lon },
          title: activity.title || activity.name || trip?.destination || 'Location',
          ...activity,
        }

        const destinationName = trip?.destination || activity.title || 'Location'

        // Persistent cache key
        const persistentCacheKey = `alt_cache_${destinationName}_${lat.toFixed(2)}_${lon.toFixed(2)}`
        const sessionCacheKey = `alternatives_${destinationName}_${lat}_${lon}`
        
        // Try to get from persistent cache first (async)
        const cachedResults = await getCache(persistentCacheKey)
        if (cachedResults && cachedResults.length > 0) {
          console.log('[AlternativesModal] Using cached alternatives:', cachedResults.length)
          if (!isCancelled) {
            setAlternatives(cachedResults)
            setLoading(false)
          }
          return // Use cache, skip API call
        }
        
        let forceRefresh = false
        
        // Check if we've used this session cache before (web only)
        forceRefresh = getSessionCache(sessionCacheKey) === 'used'
        
        console.log('[AlternativesModal] Fetching alternatives:', {
          destination: destinationName,
          lat,
          lon,
          forceRefresh,
          hasCache: !!cachedResults,
        })
        
        // Retry logic: try up to 3 times if first attempt fails
        let suggestions = null
        let lastError = null
        let apiSuccess = false
        
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            if (attempt > 0) {
              // Force refresh on retry
              forceRefresh = true
              console.log(`[AlternativesModal] Retry attempt ${attempt + 1} with forceRefresh`)
              // Wait longer between retries
              await new Promise(resolve => setTimeout(resolve, 1000 * attempt))
            }
            
            suggestions = await getQuickSuggestions(destinationName, lat, lon, 'leisure', {
              forceRefresh,
            })
            
            // Check if we got any activities
            if (suggestions?.topActivities && suggestions.topActivities.length > 0) {
              apiSuccess = true
              break // Success, exit retry loop
            } else if (attempt < 2) {
              // Not the last attempt, try again
              console.log(`[AlternativesModal] Attempt ${attempt + 1} returned empty, retrying...`)
              continue
            }
          } catch (error) {
            lastError = error
            console.error(`[AlternativesModal] Attempt ${attempt + 1} failed:`, error)
            if (attempt < 2) {
              // Wait before retrying
              await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)))
            }
          }
        }
        
        // If API failed, use cached results or generate fallbacks
        if (!apiSuccess || !suggestions || !suggestions.topActivities || suggestions.topActivities.length === 0) {
          console.warn('[AlternativesModal] API failed or returned empty, using fallbacks')
          
          // Try to use any cached results we might have
          if (cachedResults && cachedResults.length > 0) {
            console.log('[AlternativesModal] Using cached results as fallback')
            if (!isCancelled) {
              setAlternatives(cachedResults)
              setLoading(false)
            }
            return
          }
          
          // Generate fallback alternatives
          const fallbacks = generateFallbackAlternatives(destinationName, lat, lon)
          console.log('[AlternativesModal] Generated fallback alternatives:', fallbacks.length)
          
          // Cache the fallbacks for future use (async)
          await setCache(persistentCacheKey, fallbacks)
          
          if (!isCancelled) {
            setAlternatives(fallbacks)
            setLoading(false)
          }
          return
        }
        
        // Mark session cache as used (web only)
        setSessionCache(sessionCacheKey, 'used')

        // Process all activities from the response
        const allActivities = suggestions.topActivities || []
        console.log('[AlternativesModal] Received activities:', allActivities.length, {
          activities: allActivities,
          sources: allActivities.map(a => a.source),
        })
        
        // Group by source and format
        allActivities.forEach((item, index) => {
          const source = (item.source || 'unknown').toLowerCase()
          
          console.log(`[AlternativesModal] Activity ${index + 1}:`, {
            name: item.name,
            source,
            category: item.category,
            hasImage: !!item.image,
            rating: item.rating,
          })
          
          // Only include Yelp, OpenTripMap, and Eventbrite sources
          if (['yelp', 'opentripmap', 'otm', 'eventbrite'].includes(source)) {
            results.push({
              title: item.name,
              category: item.category || 'Activity',
              image: item.image,
              rating: item.rating,
              distance: item.distance || 0,
              location: { lat: item.lat || lat, lon: item.lon || lon },
              source: source === 'opentripmap' ? 'otm' : source,
              eventDate: item.eventDate,
              bookingUrl: item.bookingUrl || item.website,
            })
          } else {
            console.log(`[AlternativesModal] Skipping activity with source: ${source}`)
          }
        })
        
        console.log('[AlternativesModal] Filtered results:', results.length, {
          yelp: results.filter(r => r.source === 'yelp').length,
          otm: results.filter(r => r.source === 'otm').length,
          eventbrite: results.filter(r => r.source === 'eventbrite').length,
        })

        // Smart Prioritized Mix - sort by distance (closest first)
        const sorted = results.sort((a, b) => (a.distance || 999) - (b.distance || 999))
        
        // Ensure we always have at least some results
        if (sorted.length === 0) {
          console.warn('[AlternativesModal] No results after filtering, using fallbacks')
          const fallbacks = generateFallbackAlternatives(destinationName, lat, lon)
          sorted.push(...fallbacks)
        }
        
        // Cache successful results for future use (async)
        await setCache(persistentCacheKey, sorted)
        
        if (!isCancelled) {
          setAlternatives(sorted)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error loading alternatives:', error)
        
        // On error, try to use cache or generate fallbacks
        const destinationName = trip?.destination || alert?.activity?.title || 'Location'
        const activity = alert?.activity || alert?.suggested_changes?.affectedActivities?.[0]
        let location = null
        
        if (activity?.location) {
          location = activity.location
        } else if (trip?.lat && trip?.lon) {
          location = { lat: parseFloat(trip.lat), lon: parseFloat(trip.lon) }
        } else if (trip?.coordinates?.lat && trip?.coordinates?.lon) {
          location = { lat: parseFloat(trip.coordinates.lat), lon: parseFloat(trip.coordinates.lon) }
        }
        
        if (location && location.lat && location.lon && !isNaN(location.lat) && !isNaN(location.lon)) {
          const persistentCacheKey = `alt_cache_${destinationName}_${location.lat.toFixed(2)}_${location.lon.toFixed(2)}`
          const cachedResults = await getCache(persistentCacheKey)
          
          if (cachedResults && cachedResults.length > 0) {
            console.log('[AlternativesModal] Using cached results after error')
            if (!isCancelled) {
              setAlternatives(cachedResults)
              setLoading(false)
            }
            return
          }
          
          // Generate fallbacks as last resort
          const fallbacks = generateFallbackAlternatives(destinationName, location.lat, location.lon)
          console.log('[AlternativesModal] Using fallback alternatives after error:', fallbacks.length)
          await setCache(persistentCacheKey, fallbacks)
          
          if (!isCancelled) {
            setAlternatives(fallbacks)
            setLoading(false)
          }
        } else {
          // No location data, generate generic fallbacks
          const fallbacks = generateFallbackAlternatives(destinationName, 0, 0)
          console.log('[AlternativesModal] Using generic fallback alternatives after error')
          if (!isCancelled) {
            setAlternatives(fallbacks)
            setLoading(false)
          }
        }
      }
    }

    load()

    return () => {
      isCancelled = true
    }
  }, [alert?.id, visible, trip?.id, trip?.destination])

  const handleReplaceActivity = async alt => {
    if (!trip?.id || !alert?.id) return

    try {
      await applyAlternativeChange(trip.id, alert.id, alt)
      if (onApplied) {
        onApplied(alt)
      }
      onClose()
    } catch (error) {
      console.error('Error replacing activity:', error)
    }
  }

  const activityTitle = alert?.activity?.title || alert?.activity?.name || 'this activity'

  // Debug log
  useEffect(() => {
    console.log('[AlternativesModal] Modal state:', {
      visible,
      hasAlert: !!alert,
      alertId: alert?.id,
      hasTrip: !!trip,
      tripId: trip?.id,
    })
  }, [visible, alert, trip])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
    >
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.palette.background,
        }}
        edges={['top', 'bottom']}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: spacing.md,
            paddingBottom: spacing.md,
            borderBottomWidth: 1,
            borderBottomColor: theme.palette.border,
          }}
        >
          <SafeText style={{ ...typography.h2, color: theme.text }}>Alternatives</SafeText>
          <TouchableOpacity onPress={onClose} style={{ padding: spacing.xs }}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <SafeText
          style={{
            ...typography.h3,
            color: theme.textSecondary,
            marginLeft: spacing.md,
            marginTop: spacing.md,
            marginBottom: spacing.lg,
          }}
        >
          Alternatives for: {activityTitle}
        </SafeText>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.primary} />
            <SafeText style={{ marginTop: spacing.md, color: theme.textSecondary }}>
              Finding alternatives...
            </SafeText>
          </View>
        ) : alternatives.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
            <Ionicons name="search-outline" size={48} color={theme.textSecondary} />
            <SafeText style={{ marginTop: spacing.md, color: theme.textSecondary, textAlign: 'center' }}>
              No alternatives found for this activity
            </SafeText>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
          >
            {alternatives.map((item, i) => (
              <AlternativeItem
                key={i}
                item={item}
                theme={theme}
                spacing={spacing}
                typography={typography}
                onSelect={handleReplaceActivity}
              />
            ))}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  )
}

