import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef, useState } from 'react'
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Platform,
  ScrollView,
  TouchableOpacity,
  Animated,
  Image,
  Linking,
} from 'react-native'

import { colors, spacing, borderRadius, shadows } from '../utils/typography'
import { glassmorphismStyle } from '../utils/glassmorphism'
import { handleImageError } from '../utils/unsplash'

import SafeText from './SafeText'

/**
 * Modernized Destination Insights Component
 * Beautiful cards with gradients, icons, and smooth animations
 */
export default function DestinationInsights({
  activities = [],
  activitySuggestions = [],
  bestTimeToVisit = null,
  isLoading = false,
  collapsed = false,
  onToggleCollapse,
  tripType = 'leisure',
  style,
}) {
  const { theme } = useTheme()
  
  // Support both 'activities' and 'activitySuggestions' prop names for compatibility
  const activitiesList = activities.length > 0 ? activities : activitySuggestions || []

  // CRITICAL: Log immediately when component is called
  console.log('[DestinationInsights] 🔥 COMPONENT CALLED', {
    activitiesLength: activities.length,
    activitySuggestionsLength: activitySuggestions.length,
    activitiesListLength: activitiesList.length,
    isLoading,
    collapsed,
    tripType,
    hasBestTime: !!bestTimeToVisit,
  })

  // Debug logging for mobile
  useEffect(() => {
    console.log('[DestinationInsights] Component rendered/updated:', {
      activitiesLength: activities.length,
      activitySuggestionsLength: activitySuggestions.length,
      activitiesListLength: activitiesList.length,
      isLoading,
      collapsed,
      tripType,
      hasBestTime: !!bestTimeToVisit,
      hasOnToggleCollapse: !!onToggleCollapse,
    })
    if (activitiesList.length > 0) {
      console.log('[DestinationInsights] ✅ Activities found:', activitiesList.length)
      console.log('[DestinationInsights] First activity:', activitiesList[0])
    } else if (!isLoading) {
      console.log('[DestinationInsights] ⚠️ No activities in list!')
      console.log('[DestinationInsights] Activities prop:', activities)
      console.log('[DestinationInsights] ActivitySuggestions prop:', activitySuggestions)
    }
  }, [activities, activitySuggestions, isLoading, tripType, bestTimeToVisit, collapsed])

  // Animation for badge pulse when trip type changes
  const badgePulseAnim = useRef(new Animated.Value(1)).current
  const badgeScaleAnim = useRef(new Animated.Value(1)).current
  const previousTripType = useRef(tripType)

  // Animate badge when trip type changes
  useEffect(() => {
    if (previousTripType.current !== tripType && !isLoading) {
      // Pulse animation
      const useNative = Platform.OS !== 'web'
      Animated.sequence([
        Animated.parallel([
          Animated.timing(badgePulseAnim, {
            toValue: 1.2,
            duration: 200,
            useNativeDriver: useNative,
          }),
          Animated.timing(badgeScaleAnim, {
            toValue: 1.1,
            duration: 200,
            useNativeDriver: useNative,
          }),
        ]),
        Animated.parallel([
          Animated.timing(badgePulseAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: useNative,
          }),
          Animated.timing(badgeScaleAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: useNative,
          }),
        ]),
      ]).start()

      previousTripType.current = tripType
    }
  }, [tripType, isLoading, badgePulseAnim, badgeScaleAnim])

  // Trip type colors for badge
  const tripTypeColors = {
    leisure: ['rgba(26, 184, 122, 0.3)', 'rgba(26, 184, 122, 0.15)'],
    business: ['rgba(59, 130, 246, 0.3)', 'rgba(59, 130, 246, 0.15)'],
    adventure: ['rgba(245, 158, 11, 0.3)', 'rgba(245, 158, 11, 0.15)'],
    romantic: ['rgba(236, 72, 153, 0.3)', 'rgba(236, 72, 153, 0.15)'],
  }

  const badgeColors = tripTypeColors[tripType] || tripTypeColors.leisure
  // Loading shimmer animation
  const shimmerAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (isLoading) {
      const useNative = Platform.OS !== 'web'
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: useNative,
          }),
          Animated.timing(shimmerAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: useNative,
          }),
        ])
      ).start()
    } else {
      shimmerAnim.setValue(0)
    }
  }, [isLoading, shimmerAnim])

  const shimmerOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  })

  if (isLoading) {
    console.log('[DestinationInsights] Rendering loading state')
    return (
      <View style={[styles.container, style]}>
        <LinearGradient
          colors={[colors.primary + '0D', colors.primary + '05']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingCard}
        >
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Animated.View style={{ opacity: shimmerOpacity }}>
              <SafeText style={styles.loadingText}>
                Finding {tripType} ideas for this destination...
              </SafeText>
            </Animated.View>
          </View>
        </LinearGradient>
      </View>
    )
  }

  // Always show the component if there's a trip type, even if no activities yet
  // This allows users to see the loading state or empty state
  // But only show empty state if we're not loading and have no activities AND no best time
  if (!bestTimeToVisit && activitiesList.length === 0 && !isLoading && !collapsed) {
    // Show empty state instead of returning null
    return (
      <View style={[styles.container, style]}>
        {onToggleCollapse && (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={onToggleCollapse}
            activeOpacity={0.7}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <LinearGradient
              colors={[colors.primary + '14', colors.primary + '08']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.headerGradient}
            >
              <View style={styles.headerLeft}>
                <View style={styles.iconContainer}>
                  <Ionicons name="sparkles" size={20} color={colors.primary} />
                </View>
                <SafeText style={styles.headerTitle}>Destination Insights</SafeText>
              </View>
              <Ionicons
                name={collapsed ? 'chevron-down' : 'chevron-up'}
                size={22}
                color={colors.primary}
              />
            </LinearGradient>
          </TouchableOpacity>
        )}
        <View style={styles.emptyContainer}>
          <Ionicons
            name="information-circle-outline"
            size={24}
            color="rgba(255, 255, 255, 0.5)"
          />
          <SafeText style={styles.emptyText}>
            No activities found for this destination
          </SafeText>
          <SafeText style={styles.emptySubtext}>
            Try selecting a different trip type or destination
          </SafeText>
        </View>
      </View>
    )
  }

  console.log('[DestinationInsights] Rendering main component', {
    collapsed,
    activitiesListLength: activitiesList.length,
    hasBestTime: !!bestTimeToVisit,
  })

  return (
    <View style={[styles.container, style]} testID="destination-insights-container">
      {/* Debug: Always show header to verify component is rendering */}

      {/* Modern Header with Gradient Background */}
      {onToggleCollapse ? (
        <TouchableOpacity
          style={styles.headerButton}
          onPress={onToggleCollapse}
          activeOpacity={0.7}
          {...(Platform.OS === 'web'
            ? { 'data-button': 'true', className: 'clickable' }
            : {})}
        >
          <LinearGradient
            colors={[colors.primary + '14', colors.primary + '08']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerLeft}>
              <View style={styles.iconContainer}>
                <Ionicons name="sparkles" size={20} color={colors.primary} />
              </View>
              <SafeText style={styles.headerTitle}>Destination Insights</SafeText>
              {tripType && (
                <Animated.View
                  style={[
                    styles.tripTypeBadgeContainer,
                    {
                      transform: [{ scale: badgeScaleAnim }, { scaleX: badgePulseAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={badgeColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.tripTypeBadge}
                  >
                    <Ionicons
                      name={
                        tripType === 'leisure'
                          ? 'sunny'
                          : tripType === 'business'
                            ? 'briefcase'
                            : tripType === 'adventure'
                              ? 'compass'
                              : 'heart'
                      }
                      size={12}
                      color={colors.primary}
                      style={styles.tripTypeBadgeIcon}
                    />
                    <SafeText style={styles.tripTypeBadgeText}>
                      {tripType.charAt(0).toUpperCase() + tripType.slice(1)}
                    </SafeText>
                  </LinearGradient>
                </Animated.View>
              )}
            </View>
            <Ionicons
              name={collapsed ? 'chevron-down' : 'chevron-up'}
              size={22}
              color={colors.primary}
            />
          </LinearGradient>
        </TouchableOpacity>
      ) : (
        <View style={styles.header}>
          <LinearGradient
            colors={[colors.primary + '14', colors.primary + '08']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerLeft}>
              <View style={styles.iconContainer}>
                <Ionicons name="sparkles" size={20} color={colors.primary} />
              </View>
              <SafeText style={styles.headerTitle}>Destination Insights</SafeText>
              {tripType && (
                <Animated.View
                  style={[
                    styles.tripTypeBadgeContainer,
                    {
                      transform: [{ scale: badgeScaleAnim }, { scaleX: badgePulseAnim }],
                    },
                  ]}
                >
                  <LinearGradient
                    colors={badgeColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.tripTypeBadge}
                  >
                    <Ionicons
                      name={
                        tripType === 'leisure'
                          ? 'sunny'
                          : tripType === 'business'
                            ? 'briefcase'
                            : tripType === 'adventure'
                              ? 'compass'
                              : 'heart'
                      }
                      size={12}
                      color={colors.primary}
                      style={styles.tripTypeBadgeIcon}
                    />
                    <SafeText style={styles.tripTypeBadgeText}>
                      {tripType.charAt(0).toUpperCase() + tripType.slice(1)}
                    </SafeText>
                  </LinearGradient>
                </Animated.View>
              )}
            </View>
          </LinearGradient>
        </View>
      )}

      {!collapsed && (
        <View style={styles.content}>
          {/* Best Time to Visit - Modern Card */}
          {bestTimeToVisit && (
            <View style={[styles.card, glassmorphismStyle(theme, 0.08)]}>
              <LinearGradient
                colors={[colors.primary + '0F', colors.primary + '05']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardIconContainer}>
                    <Ionicons name="calendar" size={20} color={colors.primary} />
                  </View>
                  <SafeText style={styles.cardLabel}>Best time to visit</SafeText>
                </View>
                <SafeText style={styles.cardValue}>
                  {bestTimeToVisit.months || bestTimeToVisit.season}
                </SafeText>
                {bestTimeToVisit.reason && (
                  <View style={styles.reasonContainer}>
                    <Ionicons
                      name="information-circle-outline"
                      size={14}
                      color="rgba(255, 255, 255, 0.7)"
                    />
                    <SafeText style={styles.cardSubtext}>
                      {bestTimeToVisit.reason}
                    </SafeText>
                  </View>
                )}
              </LinearGradient>
            </View>
          )}

          {/* Suggested Activities - Modern Card Grid */}
          {activitiesList.length > 0 && (
            <View style={[styles.card, glassmorphismStyle(theme, 0.08)]}>
              <LinearGradient
                colors={[colors.primary + '0F', colors.primary + '05']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.cardIconContainer}>
                    <Ionicons name="star" size={20} color={colors.primary} />
                  </View>
                  <SafeText style={styles.cardLabel}>Suggested activities</SafeText>
                </View>
                <ScrollView
                  style={styles.activitiesList}
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={false}
                >
                  {activitiesList.slice(0, 6).map((activity, index) => {
                    const hasImage = activity.image
                    const hasRating =
                      activity.rating !== null && activity.rating !== undefined
                    const hasBooking = activity.bookingUrl || activity.website
                    const sourceIcon =
                      activity.source === 'google_places'
                        ? 'logo-google'
                        : activity.source === 'yelp'
                          ? 'restaurant'
                          : activity.source === 'eventbrite'
                            ? 'calendar'
                            : 'location'

                    // ActivityImage component with fallback
                    const ActivityImage = ({ imageUrl, category }) => {
                      const [imgSrc, setImgSrc] = useState(imageUrl ? { uri: imageUrl } : null)
                      const [fallback, setFallback] = useState(false)

                      if (!imgSrc) return null

                      return (
                        <View style={{ position: 'relative' }}>
                          <Image
                            source={imgSrc}
                            style={[
                              styles.activityImage,
                              {
                                backgroundColor: '#1A1A1D',
                                borderRadius: 16,
                              },
                            ]}
                            resizeMode="cover"
                            onError={() => {
                              setFallback(true)
                              handleImageError(setImgSrc, category?.toLowerCase() || 'travel')()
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
                        </View>
                      )
                    }

                    return (
                      <TouchableOpacity
                        key={`${activity.name}-${index}`}
                        style={styles.activityCard}
                        onPress={() => {
                          if (hasBooking) {
                            const url = activity.bookingUrl || activity.website
                            if (url) {
                              Linking.openURL(url).catch(err =>
                                console.error('Failed to open URL:', err)
                              )
                            }
                          }
                        }}
                        activeOpacity={hasBooking ? 0.7 : 1}
                        {...(Platform.OS === 'web' && hasBooking
                          ? { 'data-button': 'true', className: 'clickable' }
                          : {})}
                      >
                        {hasImage && (
                          <ActivityImage imageUrl={activity.image} category={activity.category} />
                        )}
                        <View
                          style={[
                            styles.activityContent,
                            hasImage && styles.activityContentWithImage,
                          ]}
                        >
                          <View style={styles.activityLeft}>
                            {!hasImage && (
                              <View style={styles.activityIcon}>
                                <Ionicons
                                  name={
                                    activity.category?.toLowerCase().includes('museum')
                                      ? 'library-outline'
                                      : activity.category?.toLowerCase().includes('park')
                                        ? 'leaf-outline'
                                        : activity.category
                                              ?.toLowerCase()
                                              .includes('beach')
                                          ? 'water-outline'
                                          : activity.category
                                                ?.toLowerCase()
                                                .includes('restaurant') ||
                                              activity.category
                                                ?.toLowerCase()
                                                .includes('dining')
                                            ? 'restaurant-outline'
                                            : activity.category
                                                  ?.toLowerCase()
                                                  .includes('shopping')
                                              ? 'bag-outline'
                                              : 'location-outline'
                                  }
                                  size={16}
                                  color={colors.primary}
                                />
                              </View>
                            )}
                            <View style={styles.activityTextContainer}>
                              <SafeText style={styles.activityName} numberOfLines={1}>
                                {activity.name}
                              </SafeText>
                              <View style={styles.activityMeta}>
                                {activity.category && (
                                  <View style={styles.categoryBadge}>
                                    <SafeText style={styles.activityCategory}>
                                      {String(activity.category).trim()}
                                    </SafeText>
                                  </View>
                                )}
                                {hasRating && activity.rating && (
                                  <View style={styles.ratingContainer}>
                                    <Ionicons name="star" size={12} color="#FFD700" />
                                    <SafeText style={styles.ratingText}>
                                      {typeof activity.rating === 'number' &&
                                      !isNaN(activity.rating)
                                        ? activity.rating.toFixed(1)
                                        : typeof activity.rating === 'string' &&
                                            activity.rating.trim()
                                          ? activity.rating.trim()
                                          : 'N/A'}
                                    </SafeText>
                                    {activity.reviewCount > 0 && (
                                      <SafeText style={styles.reviewCountText}>
                                        ({activity.reviewCount})
                                      </SafeText>
                                    )}
                                  </View>
                                )}
                                {activity.source && (
                                  <View style={styles.sourceBadge}>
                                    <Ionicons
                                      name={sourceIcon}
                                      size={10}
                                      color="rgba(255, 255, 255, 0.6)"
                                    />
                                    <SafeText style={styles.sourceText}>
                                      {activity.source === 'google_places'
                                        ? 'Google'
                                        : activity.source === 'yelp'
                                          ? 'Yelp'
                                          : activity.source === 'eventbrite'
                                            ? 'Eventbrite'
                                            : 'Other'}
                                    </SafeText>
                                  </View>
                                )}
                              </View>
                              {activity.description && (
                                <SafeText
                                  style={styles.activityDescription}
                                  numberOfLines={1}
                                >
                                  {activity.description}
                                </SafeText>
                              )}
                            </View>
                          </View>
                          {hasBooking && (
                            <Ionicons
                              name="open-outline"
                              size={16}
                              color={colors.primary}
                            />
                          )}
                          {!hasBooking && (
                            <Ionicons
                              name="chevron-forward"
                              size={16}
                              color="rgba(255, 255, 255, 0.5)"
                            />
                          )}
                        </View>
                      </TouchableOpacity>
                    )
                  })}
                </ScrollView>
              </LinearGradient>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
    minHeight: 200, // Ensure minimum height so it's always visible
    width: '100%', // Ensure full width
    backgroundColor: 'rgba(212, 181, 160, 0.1)', // Visible background
    zIndex: 1, // Ensure it's above other elements
    // Make it VERY visible for debugging
    borderWidth: 3,
    borderColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  loadingCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.primary + '26',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  headerButton: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  header: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  headerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary + '26',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary + '1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  tripTypeBadgeContainer: {
    marginLeft: spacing.sm,
  },
  tripTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.primary + '66',
    ...shadows.xs,
  },
  tripTypeBadgeIcon: {
    marginRight: 4,
  },
  tripTypeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  content: {
    gap: spacing.md,
  },
  card: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primary + '26',
    ...shadows.sm,
  },
  cardGradient: {
    padding: spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  cardIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary + '1F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  cardValue: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: spacing.xs,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  reasonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  cardSubtext: {
    flex: 1,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 18,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  activitiesList: {
    maxHeight: 200,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  activityImage: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.md,
    marginRight: spacing.sm,
  },
  activityContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  activityContentWithImage: {
    paddingLeft: 0,
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  activityIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary + '1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityTextContainer: {
    flex: 1,
  },
  activityName: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 2,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary + '14',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 2,
  },
  activityCategory: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    color: '#FFD700',
    fontWeight: '600',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  reviewCountText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.5)',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sourceText: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.6)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  activityDescription: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 2,
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  emptyContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    marginTop: spacing.sm,
    textAlign: 'center',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  emptySubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    marginTop: spacing.xs,
    textAlign: 'center',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
})
