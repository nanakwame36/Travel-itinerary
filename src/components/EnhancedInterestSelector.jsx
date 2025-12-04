import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect } from 'react'
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Image,
} from 'react-native'

import { getSmartInterests } from '../services/userPreferencesService'
import { colors, spacing, borderRadius, shadows } from '../utils/typography'

import SafeText from './SafeText'


/**
 * Enhanced Interest Selector with Images
 * Shows contextual suggestions based on destination and trip type
 */

const INTEREST_OPTIONS = [
  {
    id: 'culture',
    label: 'Culture',
    icon: 'library-outline',
    image:
      'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=400&h=300&fit=crop',
    description: 'Museums, art, history',
  },
  {
    id: 'nature',
    label: 'Nature',
    icon: 'leaf-outline',
    image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
    description: 'Parks, hiking, wildlife',
  },
  {
    id: 'food',
    label: 'Food',
    icon: 'restaurant-outline',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
    description: 'Restaurants, markets, tours',
  },
  {
    id: 'nightlife',
    label: 'Nightlife',
    icon: 'wine-outline',
    image:
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&h=300&fit=crop',
    description: 'Bars, clubs, entertainment',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    icon: 'bag-outline',
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
    description: 'Markets, malls, boutiques',
  },
  {
    id: 'adventure',
    label: 'Adventure',
    icon: 'bicycle-outline',
    image:
      'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400&h=300&fit=crop',
    description: 'Sports, activities, extreme',
  },
  {
    id: 'relaxation',
    label: 'Relaxation',
    icon: 'leaf-outline',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop',
    description: 'Spa, beach, wellness',
  },
  {
    id: 'family',
    label: 'Family',
    icon: 'people-outline',
    image:
      'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=300&fit=crop',
    description: 'Family-friendly activities',
  },
]

// Destination-specific popular interests
const DESTINATION_INTERESTS = {
  paris: ['culture', 'food', 'shopping'],
  tokyo: ['food', 'culture', 'adventure'],
  bali: ['nature', 'relaxation', 'adventure'],
  'new york': ['culture', 'food', 'nightlife', 'shopping'],
  dubai: ['shopping', 'adventure', 'food'],
  london: ['culture', 'food', 'shopping'],
  rome: ['culture', 'food'],
  barcelona: ['culture', 'food', 'nightlife'],
  sydney: ['nature', 'adventure', 'food'],
  singapore: ['food', 'shopping', 'culture'],
}

export default function EnhancedInterestSelector({
  selected = [],
  onChange,
  tripType = 'leisure',
  destination = null,
  userPreferences = null,
  showContextualSuggestions = true,
  style,
}) {
  const [selectedInterests, setSelectedInterests] = useState(selected)
  const [contextualInterests, setContextualInterests] = useState([])

  // Get smart defaults when destination or trip type changes
  useEffect(() => {
    if (showContextualSuggestions && (destination || tripType)) {
      const smartInterests = getSmartInterests(tripType, destination, userPreferences)
      setTimeout(() => {
        setContextualInterests(smartInterests)
        // Auto-select smart interests if user hasn't selected any yet
        if (selectedInterests.length === 0 && smartInterests.length > 0) {
          setSelectedInterests(smartInterests)
          onChange(smartInterests)
        }
      }, 0)
    }
  }, [destination, tripType, userPreferences, showContextualSuggestions, selectedInterests.length, onChange])

  // Sync with external selected prop
  useEffect(() => {
    if (selected && selected.length > 0) {
      setTimeout(() => {
        setSelectedInterests(selected)
      }, 0)
    } else if (selected && selected.length === 0 && selectedInterests.length > 0) {
      setTimeout(() => {
        setSelectedInterests([])
      }, 0)
    }
  }, [selected, selectedInterests.length])

  const toggleInterest = interestId => {
    const newSelection = selectedInterests.includes(interestId)
      ? selectedInterests.filter(id => id !== interestId)
      : [...selectedInterests, interestId]

    setSelectedInterests(newSelection)
    onChange(newSelection)
  }

  const getDestinationInterests = () => {
    if (!destination) return []
    const destKey = destination.toLowerCase().trim()
    return DESTINATION_INTERESTS[destKey] || []
  }

  const isContextual = interestId => {
    return (
      contextualInterests.includes(interestId) ||
      getDestinationInterests().includes(interestId)
    )
  }

  const allInterests = INTEREST_OPTIONS
  const destinationInterests = getDestinationInterests()

  // Prepare contextual banner text
  const getContextualBannerText = () => {
    if (!showContextualSuggestions || !destination || destinationInterests.length === 0) {
      return null
    }

    const interestLabels = destinationInterests
      .map(id => {
        const interest = INTEREST_OPTIONS.find(i => i.id === id)
        return interest?.label
      })
      .filter(label => label && typeof label === 'string')

    const labelsText =
      interestLabels.length > 0 ? interestLabels.join(', ') : 'Various interests'
    const destinationText = String(destination || '')

    return `Popular in ${destinationText}: ${labelsText}`
  }

  const contextualBannerText = getContextualBannerText()

  return (
    <View style={[styles.container, style]}>
      {contextualBannerText && (
        <View style={styles.contextualBanner}>
          <Ionicons
            name="sparkles"
            size={16}
            color={colors.primary}
            style={{ marginRight: spacing.xs }}
          />
          <SafeText style={styles.contextualText}>{contextualBannerText}</SafeText>
        </View>
      )}

      <SafeText style={styles.label}>Interests (Select all that apply)</SafeText>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {allInterests.map(interest => {
          const isSelected = selectedInterests.includes(interest.id)
          const isContextualSuggestion = isContextual(interest.id)

          return (
            <TouchableOpacity
              key={interest.id}
              style={[
                styles.interestCard,
                isSelected && styles.interestCardSelected,
                isContextualSuggestion && !isSelected && styles.interestCardSuggested,
              ]}
              onPress={() => toggleInterest(interest.id)}
              activeOpacity={0.8}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              {/* Image Background */}
              <Image
                source={{ uri: interest.image }}
                style={styles.interestImage}
                resizeMode="cover"
              />

              {/* Overlay */}
              <View
                style={[
                  styles.interestOverlay,
                  isSelected && styles.interestOverlaySelected,
                ]}
              />

              {/* Content */}
              <View style={styles.interestContent}>
                <Ionicons
                  name={interest.icon}
                  size={24}
                  color={isSelected ? '#FFFFFF' : colors.primary}
                  style={styles.interestIcon}
                />
                <SafeText
                  style={[
                    styles.interestLabel,
                    isSelected && styles.interestLabelSelected,
                  ]}
                >
                  {interest.label}
                </SafeText>
                {isContextualSuggestion && !isSelected && (
                  <View style={styles.suggestedBadge}>
                    <SafeText style={styles.suggestedBadgeText}>Suggested</SafeText>
                  </View>
                )}
              </View>

              {/* Selected Checkmark */}
              {isSelected && (
                <View style={styles.checkmarkContainer}>
                  <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                </View>
              )}
            </TouchableOpacity>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  contextualBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 181, 160, 0.1)',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(212, 181, 160, 0.2)',
  },
  contextualText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: spacing.md,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingRight: spacing.md,
  },
  interestCard: {
    width: 140,
    height: 160,
    borderRadius: borderRadius.md,
    marginRight: spacing.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: '#1A1A1A',
    ...shadows.sm,
  },
  interestCardSelected: {
    borderColor: colors.primary,
    ...shadows.md,
  },
  interestCardSuggested: {
    borderColor: 'rgba(212, 181, 160, 0.4)',
    borderStyle: 'dashed',
  },
  interestImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.4,
  },
  interestOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  interestOverlaySelected: {
    backgroundColor: 'rgba(212, 181, 160, 0.3)',
  },
  interestContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    zIndex: 1,
  },
  interestIcon: {
    marginBottom: spacing.xs,
  },
  interestLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  interestLabelSelected: {
    color: '#FFFFFF',
  },
  suggestedBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
  suggestedBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  checkmarkContainer: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    zIndex: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: borderRadius.full,
  },
})
