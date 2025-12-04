import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useEffect, memo, useState } from 'react'
import {
  View,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Animated,
  Platform,
  ActivityIndicator,
} from 'react-native'

import { setCursorType } from '../utils/cursorStyles'
import { typography, spacing, borderRadius, shadows } from '../utils/typography'

import SafeText from './SafeText'

const DestinationCard = ({ destination, onPress }) => {
  console.log(
    '[DestinationCard] Component rendering for:',
    destination?.name || destination?.city_name,
    'Full destination:',
    destination
  )

  const scaleAnim = useRef(new Animated.Value(1)).current
  const shadowAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  // Get image URL - handle both formats
  const imageUrl =
    destination?.image || destination?.image_url || destination?.cover_image_url

  console.log(
    '[DestinationCard] Image URL resolved:',
    imageUrl,
    'from destination keys:',
    destination ? Object.keys(destination) : 'no destination'
  )

  // Debug logging for image URLs
  useEffect(() => {
    if (imageUrl) {
      console.log(
        `[DestinationCard] Loading image for ${destination.name || destination.city_name}:`,
        imageUrl
      )
      console.log(
        `[DestinationCard] Full destination object:`,
        JSON.stringify(destination, null, 2)
      )
      // Reset loading state when URL changes
      setImageLoading(true)
      setImageError(false)

      // Preload image for web
      if (Platform.OS === 'web') {
        const img = new window.Image()
        img.onload = () => {
          console.log(`[DestinationCard] Image preloaded successfully:`, imageUrl)
          setImageLoading(false)
        }
        img.onerror = () => {
          console.error(`[DestinationCard] Image preload failed:`, imageUrl)
          setImageError(true)
          setImageLoading(false)
        }
        img.src = imageUrl
      }
    } else {
      console.warn(
        `[DestinationCard] No image URL for ${destination.name || destination.city_name}`
      )
      console.warn(
        `[DestinationCard] Available destination keys:`,
        Object.keys(destination)
      )
      setImageError(true)
      setImageLoading(false)
    }
  }, [imageUrl, destination.name, destination.city_name])

  // Timeout fallback - if image doesn't load in 10 seconds, show placeholder
  useEffect(() => {
    if (imageUrl && imageLoading) {
      const timeout = setTimeout(() => {
        if (imageLoading) {
          console.warn(
            `[DestinationCard] Image load timeout for ${destination.name || destination.city_name}`
          )
          setImageLoading(false)
          // Don't set error, just stop showing loading spinner
        }
      }, 10000)

      return () => clearTimeout(timeout)
    }
  }, [imageUrl, imageLoading, destination.name, destination.city_name])

  useEffect(() => {
    // Faster fade in for better perceived performance
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300, // Reduced from 600ms
      useNativeDriver: true,
    }).start()
  }, [])

  // Set cursor type for web using ref
  const cardRef = useRef(null)

  useEffect(() => {
    if (Platform.OS === 'web' && cardRef.current) {
      const element = cardRef.current
      if (element && element.setNativeProps) {
        // For React Native Web, we need to access the underlying DOM element
        const timer = setTimeout(() => {
          try {
            const domElement = element._nativeNode || element
            if (domElement && domElement.classList) {
              setCursorType(domElement, 'airplane')
            }
          } catch (e) {
            // Fallback: use data attribute
            if (element.setAttribute) {
              element.setAttribute('data-cursor', 'airplane')
            }
          }
        }, 100)
        return () => clearTimeout(timer)
      }
    }
  }, [])

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1.03,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(shadowAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }),
    ]).start()
  }

  const shadowOpacity = shadowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.18, 0.35],
  })

  const shadowRadius = shadowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 28],
  })

  return (
    <Animated.View
      ref={cardRef}
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          shadowOpacity,
          shadowRadius,
        },
      ]}
      {...(Platform.OS === 'web'
        ? { 'data-interactive': 'true', className: 'destination-card clickable' }
        : {})}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.touchable}
        {...(Platform.OS === 'web'
          ? { 'data-interactive': 'true', className: 'clickable' }
          : {})}
      >
        {imageUrl && !imageError ? (
          <View style={styles.imageContainer}>
            <ImageBackground
              source={{ uri: imageUrl }}
              style={styles.imageBackground}
              resizeMode="cover"
              imageStyle={styles.imageStyle}
            >
              {imageLoading && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color="#FFFFFF" />
                </View>
              )}
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={styles.gradient}
              >
                <View style={styles.content}>
                  {destination.tags && destination.tags.length > 0 && (
                    <View style={styles.tagContainer}>
                      {destination.tags.slice(0, 2).map((tag, index) => (
                        <View key={index} style={styles.tag}>
                          <SafeText style={styles.tagText}>{tag}</SafeText>
                        </View>
                      ))}
                    </View>
                  )}
                  <SafeText style={styles.name}>
                    {destination.name || destination.city_name}
                  </SafeText>
                  <View style={styles.locationRow}>
                    <Ionicons name="location" size={16} color="#FFFFFF" />
                    <SafeText style={styles.location}>
                      {destination.location || destination.country}
                    </SafeText>
                  </View>
                </View>
              </LinearGradient>
            </ImageBackground>
          </View>
        ) : (
          <LinearGradient
            colors={['#4A90E2', '#357ABD']}
            style={styles.placeholderGradient}
          >
            <View style={styles.placeholderContent}>
              <Ionicons
                name="location"
                size={48}
                color="#FFFFFF"
                style={styles.placeholderIcon}
              />
              <SafeText style={styles.placeholderName}>
                {destination.name || destination.city_name}
              </SafeText>
              {destination.location && (
                <SafeText style={styles.placeholderLocation}>
                  {destination.location}
                </SafeText>
              )}
            </View>
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.3)']}
              style={styles.placeholderGradientOverlay}
            />
          </LinearGradient>
        )}
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 320,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: spacing.md,
    backgroundColor: '#1A1A1A',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }
      : {}),
  },
  touchable: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  imageBackground: {
    width: '100%',
    height: '100%',
  },
  imageStyle: {
    width: '100%',
    height: '100%',
    ...(Platform.OS === 'web'
      ? {
          objectFit: 'cover',
        }
      : {}),
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
    padding: spacing.xl,
    zIndex: 2,
    pointerEvents: 'none',
  },
  content: {
    width: '100%',
    zIndex: 3,
    pointerEvents: 'none',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    ...(Platform.OS === 'web'
      ? {
          backdropFilter: 'blur(10px)',
        }
      : {}),
  },
  tagText: {
    ...typography.caption,
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  name: {
    ...typography.h4,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
    fontSize: 28,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
    letterSpacing: -0.5,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  placeholderGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderContent: {
    alignItems: 'center',
    zIndex: 2,
  },
  placeholderIcon: {
    marginBottom: spacing.md,
    opacity: 0.9,
  },
  placeholderName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  placeholderLocation: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.8,
    textAlign: 'center',
  },
  placeholderGradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
})

// Memoize component to prevent unnecessary re-renders
export default memo(DestinationCard, (prevProps, nextProps) => {
  return (
    prevProps.destination.id === nextProps.destination.id &&
    prevProps.destination.image === nextProps.destination.image
  )
})
