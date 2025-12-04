import { Ionicons } from '@expo/vector-icons'
import React, { useRef, useEffect, memo, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native'

import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

const ItineraryCard = ({ itinerary, onView, onGenerateSimilar }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const [isFavorited, setIsFavorited] = useState(false)

  useEffect(() => {
    // Faster fade in, reduced delay
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300, // Reduced from 600ms
      delay: itinerary.id * 50, // Reduced delay
      useNativeDriver: true,
    }).start()
  }, [])

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start()
  }

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 300,
      friction: 10,
      useNativeDriver: true,
    }).start()
  }

  const toggleFavorite = e => {
    e?.stopPropagation?.()
    setIsFavorited(!isFavorited)
  }

  // Format price - using mock prices for now
  const formatPrice = days => {
    const prices = { 3: 2500, 4: 3200, 5: 4500, 7: 6800 }
    return `$${prices[days] || 3000}`
  }

  const days = itinerary.duration ? parseInt(itinerary.duration) : 4
  const nights = days - 1

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onView}
        style={styles.touchable}
        {...(Platform.OS === 'web'
          ? { 'data-interactive': 'true', className: 'activity-card clickable' }
          : {})}
      >
        {/* Image Section */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: itinerary.image }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Favorite Button */}
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={toggleFavorite}
            activeOpacity={0.7}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <Ionicons
              name={isFavorited ? 'heart' : 'heart-outline'}
              size={24}
              color={isFavorited ? '#FF3B5C' : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>

        {/* Content Section - Clean White Card */}
        <View style={styles.content}>
          {/* Title */}
          <Text style={styles.title} numberOfLines={2}>
            {itinerary.title}
          </Text>

          {/* Duration */}
          <Text style={styles.duration}>
            {nights} Nights / {days} Days
          </Text>

          {/* Bottom Row - Price Button */}
          <View style={styles.bottomRow}>
            <TouchableOpacity
              style={styles.priceButton}
              onPress={onView}
              activeOpacity={0.8}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text style={styles.priceText}>{formatPrice(days)}</Text>
            </TouchableOpacity>

            {onGenerateSimilar && (
              <TouchableOpacity
                style={styles.generateButton}
                onPress={onGenerateSimilar}
                activeOpacity={0.7}
                {...(Platform.OS === 'web'
                  ? { 'data-button': 'true', className: 'clickable' }
                  : {})}
              >
                <Ionicons name="sparkles" size={18} color={colors.primary} />
                <Text style={styles.generateText}>Generate Similar</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    ...shadows.lg,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }
      : {}),
  },
  touchable: {
    width: '100%',
  },
  imageContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
    ...shadows.sm,
  },
  content: {
    padding: spacing.lg + spacing.md,
    backgroundColor: '#FFFFFF',
  },
  title: {
    ...typography.h5,
    color: colors.text.primary,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.sm,
    lineHeight: 32,
    letterSpacing: -0.3,
  },
  duration: {
    ...typography.body,
    color: colors.text.secondary,
    fontSize: 16,
    fontWeight: '500',
    marginBottom: spacing.lg,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  priceButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.full,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
    ...(Platform.OS === 'web'
      ? {
          transition: 'all 0.2s ease',
        }
      : {}),
  },
  priceText: {
    ...typography.button,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.full,
    backgroundColor: '#F5F5F5',
    borderWidth: 1.5,
    borderColor: colors.primary,
    ...(Platform.OS === 'web'
      ? {
          transition: 'all 0.2s ease',
        }
      : {}),
  },
  generateText: {
    ...typography.buttonSmall,
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
})

// Memoize component to prevent unnecessary re-renders
export default memo(ItineraryCard, (prevProps, nextProps) => {
  return (
    prevProps.itinerary.id === nextProps.itinerary.id &&
    prevProps.itinerary.image === nextProps.itinerary.image
  )
})
