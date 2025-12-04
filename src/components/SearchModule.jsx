import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Platform,
  AccessibilityInfo,
} from 'react-native'

import { searchDestinations } from '../api/destinations'
import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import Calendar from './Calendar'

export default function SearchModule({ onSearch }) {
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [tripType, setTripType] = useState('leisure')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [focusedInput, setFocusedInput] = useState(null)

  const slideAnim = useRef(new Animated.Value(-50)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(1)).current
  const cardScaleAnim = useRef(new Animated.Value(0.95)).current
  const debounceTimer = useRef(null)

  useEffect(() => {
    // Slide up and fade in animation
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(cardScaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()

    // Pulse animation for search button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.03,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start()
  }, [])

  const handleDestinationChange = text => {
    setDestination(text)
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    if (!text || text.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await searchDestinations(text.trim(), { forceRefresh: false })
        setSuggestions(results.slice(0, 8))
        setShowSuggestions(results.length > 0)
      } catch (error) {
        console.error('Destination search error (SearchModule):', error)
        setSuggestions([])
        setShowSuggestions(false)
      }
    }, 300)
  }

  const handleSearch = () => {
    if (onSearch) {
      onSearch({
        destination,
        startDate,
        endDate,
        guests,
        tripType,
      })
    }
    // Announce search action for screen readers
    if (Platform.OS === 'web') {
      const announcement = `Searching for trips to ${destination || 'your destination'}`
      AccessibilityInfo.announceForAccessibility?.(announcement)
    }
  }

  const tripTypes = [
    {
      id: 'leisure',
      label: 'Leisure',
      icon: 'sunny-outline',
      ariaLabel: 'Leisure trip type',
    },
    {
      id: 'business',
      label: 'Business',
      icon: 'briefcase-outline',
      ariaLabel: 'Business trip type',
    },
    {
      id: 'adventure',
      label: 'Adventure',
      icon: 'bicycle-outline',
      ariaLabel: 'Adventure trip type',
    },
    {
      id: 'romantic',
      label: 'Romantic',
      icon: 'heart-outline',
      ariaLabel: 'Romantic trip type',
    },
  ]

  const adjustGuests = delta => {
    const newValue = Math.max(1, Math.min(20, guests + delta))
    setGuests(newValue)
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
      accessibilityRole="form"
      accessibilityLabel="Plan your trip search form"
    >
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{ scale: cardScaleAnim }],
          },
        ]}
      >
        {/* Header with Icon */}
        <View style={styles.header}>
          <View style={styles.headerIconContainer}>
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.headerIcon}
            >
              <Ionicons name="airplane" size={24} color="#FFFFFF" />
            </LinearGradient>
          </View>
          <Text style={styles.title}>Plan Your Trip</Text>
        </View>

        {/* Destination Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label} accessibilityRole="text">
            Destination
          </Text>
          <View
            style={[
              styles.inputContainer,
              focusedInput === 'destination' && styles.inputContainerFocused,
            ]}
          >
            <Ionicons
              name="location"
              size={22}
              color={colors.primary}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Where do you want to go?"
              placeholderTextColor="#999"
              value={destination}
              onChangeText={handleDestinationChange}
              onFocus={() => setFocusedInput('destination')}
              onBlur={() => setFocusedInput(null)}
              accessibilityLabel="Destination input"
              accessibilityHint="Type to search for destinations"
              autoComplete="off"
              autoCorrect={false}
            />
            {destination.length > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setDestination('')
                  setShowSuggestions(false)
                }}
                accessibilityLabel="Clear destination"
                style={styles.clearButton}
              >
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
          {showSuggestions && suggestions.length > 0 && (
            <View
              style={styles.suggestionsContainer}
              accessibilityRole="list"
              accessibilityLabel="Destination suggestions"
            >
              {suggestions.map((suggestion, index) => {
                const label =
                  suggestion.display_name ||
                  (suggestion.city_name && suggestion.country
                    ? `${suggestion.city_name}, ${suggestion.country}`
                    : suggestion.city_name || suggestion.name || '')

                return (
                  <TouchableOpacity
                    key={suggestion.id || `${label}-${index}`}
                    style={styles.suggestionItem}
                    onPress={() => {
                      setDestination(label)
                      setShowSuggestions(false)
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${label}`}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    <Ionicons name="location" size={18} color={colors.primary} />
                    <Text style={styles.suggestionText}>{label}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          )}
        </View>

        {/* Dates Row */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Calendar
              value={startDate}
              onChange={setStartDate}
              mode="single"
              minDate={new Date().toISOString().split('T')[0]}
              showHeader={false}
              showTodayButton={false}
            />
          </View>
          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Calendar
              value={endDate}
              onChange={setEndDate}
              mode="single"
              minDate={startDate || new Date().toISOString().split('T')[0]}
              showHeader={false}
              showTodayButton={false}
            />
          </View>
        </View>

        {/* Guests Selector */}
        <View style={styles.inputGroup}>
          <Text style={styles.label} accessibilityRole="text">
            Guests
          </Text>
          <View style={styles.guestsContainer}>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() => adjustGuests(-1)}
              accessibilityLabel="Decrease guest count"
              accessibilityRole="button"
              disabled={guests <= 1}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name="remove-circle"
                size={28}
                color={guests <= 1 ? '#CCC' : colors.primary}
              />
            </TouchableOpacity>
            <View style={styles.guestCountContainer}>
              <Text style={styles.guestCount} accessibilityLabel={`${guests} guests`}>
                {guests}
              </Text>
              <Text style={styles.guestLabel}>guests</Text>
            </View>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() => adjustGuests(1)}
              accessibilityLabel="Increase guest count"
              accessibilityRole="button"
              disabled={guests >= 20}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name="add-circle"
                size={28}
                color={guests >= 20 ? '#CCC' : colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Trip Type Selector */}
        <View style={styles.inputGroup}>
          <Text style={styles.label} accessibilityRole="text">
            Trip Type
          </Text>
          <View
            style={styles.tripTypeContainer}
            accessibilityRole="radiogroup"
            accessibilityLabel="Select trip type"
          >
            {tripTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.tripTypeButton,
                  tripType === type.id && styles.tripTypeButtonActive,
                ]}
                onPress={() => setTripType(type.id)}
                accessibilityRole="radio"
                accessibilityLabel={type.ariaLabel}
                accessibilityState={{ checked: tripType === type.id }}
                {...(Platform.OS === 'web'
                  ? { 'data-button': 'true', className: 'clickable' }
                  : {})}
              >
                {tripType === type.id && (
                  <LinearGradient
                    colors={[colors.primary, colors.primaryLight]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                )}
                <Ionicons
                  name={type.icon}
                  size={20}
                  color={tripType === type.id ? '#FFFFFF' : '#666'}
                />
                <Text
                  style={[
                    styles.tripTypeText,
                    tripType === type.id && styles.tripTypeTextActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Search Button */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={handleSearch}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Search trips"
            accessibilityHint="Search for trips based on your selected criteria"
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.searchButtonGradient}
            >
              <Text style={styles.searchButtonText}>Search Trips</Text>
              <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 520,
    padding: spacing.md,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl + 4,
    padding: spacing.xl,
    ...shadows.xl,
    borderWidth: 1,
    borderColor: 'rgba(20, 164, 108, 0.1)',
    // Glassmorphism effect for web
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
    }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  headerIconContainer: {
    ...shadows.md,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '900',
    fontSize: 36,
    letterSpacing: -1,
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.lg,
    position: 'relative',
  },
  label: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing.md,
    fontWeight: '700',
    fontSize: 18,
    letterSpacing: -0.2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border.light,
    paddingHorizontal: spacing.md,
    minHeight: 64,
    transition: 'all 0.2s ease',
    ...(Platform.OS === 'web' ? { className: 'clickable' } : {}),
  },
  inputContainerFocused: {
    borderColor: colors.primary,
    backgroundColor: '#FFFFFF',
    ...shadows.sm,
    shadowColor: colors.primary,
    shadowOpacity: 0.15,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text.primary,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  clearButton: {
    padding: 4,
    marginLeft: spacing.xs,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.md,
    marginTop: 4,
    ...shadows.lg,
    zIndex: 1000,
    maxHeight: 240,
    overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    minHeight: 48,
  },
  suggestionText: {
    marginLeft: spacing.sm,
    ...typography.body,
    color: colors.text.primary,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  guestsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    backgroundColor: '#FAFAFA',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.border.light,
    minHeight: 64,
    ...(Platform.OS === 'web' ? { className: 'clickable' } : {}),
  },
  guestButton: {
    padding: spacing.xs,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestCountContainer: {
    alignItems: 'center',
    minWidth: 60,
  },
  guestCount: {
    ...typography.h4,
    color: colors.text.primary,
    fontWeight: '700',
    fontSize: 24,
  },
  guestLabel: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },
  tripTypeContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  tripTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: '#FAFAFA',
    borderWidth: 2,
    borderColor: colors.border.light,
    minWidth: 100,
    minHeight: 52,
    overflow: 'hidden',
    position: 'relative',
  },
  tripTypeButtonActive: {
    borderColor: colors.primary,
    ...shadows.sm,
    shadowColor: colors.primary,
  },
  tripTypeText: {
    ...typography.buttonSmall,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  tripTypeTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  searchButton: {
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    overflow: 'hidden',
    ...shadows.clickable,
  },
  searchButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
  },
  searchButtonText: {
    ...typography.button,
    color: colors.text.inverse,
    fontWeight: '700',
    fontSize: 16,
  },
})
