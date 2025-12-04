import React from 'react'
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native'

import { useDestinations } from '../hooks/useDestinations'
import { spacing } from '../utils/typography'

import DestinationCard from './DestinationCard'
import SafeText from './SafeText'

const { width } = Dimensions.get('window')
const isMobile = width < 768
const isTablet = width >= 768 && width < 1024

/**
 * Generate tags based on destination name/country
 * This is a fallback when tags aren't provided by the API
 */
const generateTags = (cityName, country) => {
  const city = cityName?.toLowerCase() || ''
  const tags = []

  // City-specific tags
  if (city.includes('paris') || city.includes('rome') || city.includes('london')) {
    tags.push('Culture', 'History')
  } else if (
    city.includes('tokyo') ||
    city.includes('seoul') ||
    city.includes('bangkok')
  ) {
    tags.push('Foodie', 'Culture')
  } else if (city.includes('dubai') || city.includes('singapore')) {
    tags.push('Luxury', 'Modern')
  } else if (
    city.includes('bali') ||
    city.includes('maldives') ||
    city.includes('sydney')
  ) {
    tags.push('Beach', 'Adventure')
  } else if (
    city.includes('new york') ||
    city.includes('tokyo') ||
    city.includes('london')
  ) {
    tags.push('Urban', 'Foodie')
  } else {
    // Default tags based on common patterns
    tags.push('Explore', 'Travel')
  }

  return tags.length > 0 ? tags : ['Explore', 'Travel']
}

/**
 * Map API destination data to DestinationCard format
 */
const mapDestinationData = apiDestination => {
  return {
    id: apiDestination.id || apiDestination.city_name?.toLowerCase().replace(/\s+/g, '-'),
    name: apiDestination.city_name || apiDestination.name || 'Unknown',
    location: apiDestination.country || apiDestination.location || '',
    image:
      apiDestination.image_url ||
      apiDestination.image ||
      'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop',
    tags:
      apiDestination.tags ||
      generateTags(apiDestination.city_name, apiDestination.country),
    // Keep original data for navigation
    lat: apiDestination.lat,
    lon: apiDestination.lon,
    originalData: apiDestination,
  }
}

/**
 * Minimal Luxury Destinations Section
 * Clean grid layout with premium cards - now with dynamic data
 */
export default function MinimalDestinationsSection({ onDestinationPress }) {
  const { destinations: apiDestinations, loading, error } = useDestinations()

  // Debug logging
  React.useEffect(() => {
    console.log('[MinimalDestinationsSection] State:', {
      loading,
      error,
      apiDestinationsCount: apiDestinations?.length || 0,
      apiDestinations: apiDestinations,
    })
  }, [apiDestinations, loading, error])

  // Map API destinations to card format
  const destinations = React.useMemo(() => {
    console.log(
      '[MinimalDestinationsSection] Mapping destinations, apiDestinations:',
      apiDestinations
    )

    if (!apiDestinations) {
      console.log('[MinimalDestinationsSection] No apiDestinations')
      return []
    }

    // Handle both array and object responses
    const destinationsArray = Array.isArray(apiDestinations)
      ? apiDestinations
      : apiDestinations.data || []

    console.log('[MinimalDestinationsSection] Destinations array:', destinationsArray)

    if (destinationsArray.length === 0) {
      console.log('[MinimalDestinationsSection] Empty destinations array')
      return []
    }

    // Take top 6 destinations and map them
    const mapped = destinationsArray.slice(0, 6).map(mapDestinationData)
    console.log('[MinimalDestinationsSection] Mapped destinations:', mapped)
    console.log('[MinimalDestinationsSection] First destination image:', mapped[0]?.image)
    console.log(
      '[MinimalDestinationsSection] First destination keys:',
      mapped[0] ? Object.keys(mapped[0]) : 'none'
    )
    return mapped
  }, [apiDestinations])
  const renderDestinations = () => {
    // Show skeleton loaders instead of blocking spinner
    if (loading && destinations.length === 0) {
      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {[1, 2, 3, 4].map(i => (
            <View key={i} style={styles.skeletonCard}>
              <View style={styles.skeletonImage} />
              <View style={styles.skeletonText} />
              <View style={[styles.skeletonText, { width: '60%' }]} />
            </View>
          ))}
        </ScrollView>
      )
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <SafeText style={styles.errorText}>Unable to load destinations</SafeText>
          <SafeText style={styles.errorSubtext}>Please try again later</SafeText>
        </View>
      )
    }

    if (destinations.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <SafeText style={styles.emptyText}>No destinations available</SafeText>
        </View>
      )
    }

    if (isMobile) {
      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {destinations.map((dest, index) => {
            console.log(
              `[MinimalDestinationsSection] Rendering card ${index}:`,
              dest.name,
              'Image:',
              dest.image
            )
            return (
              <View key={dest.id} style={styles.cardWrapper}>
                <DestinationCard
                  destination={dest}
                  onPress={() => onDestinationPress?.(dest.originalData || dest)}
                />
              </View>
            )
          })}
        </ScrollView>
      )
    }

    const columns = isTablet ? 2 : 3
    return (
      <View style={styles.grid}>
        {destinations.map((dest, index) => {
          console.log(
            `[MinimalDestinationsSection] Rendering grid card ${index}:`,
            dest.name,
            'Image:',
            dest.image
          )
          return (
            <View
              key={dest.id}
              style={[styles.gridItem, { width: `${100 / columns - 2}%` }]}
            >
              <DestinationCard
                destination={dest}
                onPress={() => onDestinationPress?.(dest.originalData || dest)}
              />
            </View>
          )
        })}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <SafeText style={styles.title}>Explore Top Destinations</SafeText>
        <SafeText style={styles.subtitle}>
          Curated places chosen for your perfect trip.
        </SafeText>
      </View>
      {renderDestinations()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: Platform.OS === 'web' ? spacing.xl : spacing.lg, // Add side padding on mobile
    paddingTop: Platform.OS === 'web' ? spacing.xxxl : spacing.xl, // Top padding for header
    paddingBottom: spacing.xxxl,
    backgroundColor: '#000000',
    ...(Platform.OS === 'web' && {
      position: 'relative',
      zIndex: 1, // Lower than header to ensure header stays on top
    }),
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: Platform.OS === 'web' ? 40 : 32,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  horizontalScroll: {
    paddingHorizontal: Platform.OS === 'web' ? spacing.md : 0, // No side padding on mobile
    gap: spacing.md,
  },
  cardWrapper: {
    width: 280,
    marginRight: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    justifyContent: 'center',
  },
  gridItem: {
    marginBottom: spacing.lg,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    minHeight: 200,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    minHeight: 200,
  },
  errorText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: spacing.xs,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  errorSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    minHeight: 200,
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  skeletonCard: {
    width: 280,
    marginRight: spacing.md,
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    overflow: 'hidden',
  },
  skeletonImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#2A2A2A',
  },
  skeletonText: {
    height: 16,
    backgroundColor: '#2A2A2A',
    borderRadius: 4,
    marginTop: spacing.sm,
    marginHorizontal: spacing.md,
    width: '80%',
  },
})
