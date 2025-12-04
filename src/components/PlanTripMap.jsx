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
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native'

import { searchDestinations } from '../api/destinations'
import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import Calendar from './Calendar'

// Lazy load InteractiveGlobe to avoid bundling issues
let InteractiveGlobe
if (Platform.OS !== 'web') {
  InteractiveGlobe = require('./InteractiveGlobe').default
} else {
  // Web fallback - simple globe placeholder
  const WebGlobePlaceholder = ({ onLocationSelect: _onLocationSelect, style }) => (
    <View style={[styles.mapPlaceholder, style]}>
      <Ionicons name="globe" size={64} color={colors.primary} />
      <Text style={styles.mapPlaceholderText}>Interactive Map</Text>
      <Text style={styles.mapPlaceholderSubtext}>
        Tap popular destinations below or use the form
      </Text>
    </View>
  )
  WebGlobePlaceholder.displayName = 'WebGlobePlaceholder'
  InteractiveGlobe = WebGlobePlaceholder
}

const { width, height } = Dimensions.get('window')
const isMobile = width < 768

export default function PlanTripMap({ onSearch }) {
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [tripType, setTripType] = useState('leisure')
  const [showForm, setShowForm] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [focusedInput, setFocusedInput] = useState(null)

  const formAnim = useRef(new Animated.Value(1)).current
  const fadeAnim = useRef(new Animated.Value(0)).current
  const debounceTimer = useRef(null)

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start()
  }, [])

  useEffect(() => {
    if (selectedLocation) {
      setDestination(selectedLocation.name || selectedLocation)
    }
  }, [selectedLocation])

  const handleDestinationChange = text => {
    setDestination(text)
    // Clear previous debounce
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
        console.error('Destination search error (PlanTripMap):', error)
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
  }

  const toggleForm = () => {
    Animated.spring(formAnim, {
      toValue: showForm ? 0 : 1,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start()
    setShowForm(!showForm)
  }

  const tripTypes = [
    { id: 'leisure', label: 'Leisure', icon: 'sunny-outline' },
    { id: 'business', label: 'Business', icon: 'briefcase-outline' },
    { id: 'adventure', label: 'Adventure', icon: 'bicycle-outline' },
    { id: 'romantic', label: 'Romantic', icon: 'heart-outline' },
  ]

  const adjustGuests = delta => {
    setGuests(Math.max(1, Math.min(20, guests + delta)))
  }

  const popularDestinations = [
    { name: 'Paris', coords: { lat: 48.8566, lng: 2.3522 } },
    { name: 'Tokyo', coords: { lat: 35.6762, lng: 139.6503 } },
    { name: 'Bali', coords: { lat: -8.3405, lng: 115.092 } },
    { name: 'New York', coords: { lat: 40.7128, lng: -74.006 } },
    { name: 'Dubai', coords: { lat: 25.2048, lng: 55.2708 } },
  ]

  return (
    <View style={styles.container}>
      {/* Map Background */}
      <View style={styles.mapContainer}>
        <InteractiveGlobe
          onLocationSelect={location => {
            setSelectedLocation(location)
            setShowForm(true)
          }}
        />

        {/* Map Controls Overlay */}
        <View style={styles.mapControls}>
          <TouchableOpacity
            style={styles.mapControlButton}
            onPress={toggleForm}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <Ionicons
              name={showForm ? 'chevron-down' : 'chevron-up'}
              size={24}
              color={colors.primary}
            />
            <Text style={styles.mapControlText}>
              {showForm ? 'Hide Form' : 'Show Form'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Popular Destinations Quick Access */}
        <View style={styles.quickDestinations}>
          <Text style={styles.quickDestinationsTitle}>Quick Select</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickDestinationsList}
          >
            {popularDestinations.map((dest, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickDestinationButton}
                onPress={() => {
                  setDestination(dest.name)
                  setSelectedLocation(dest)
                }}
                {...(Platform.OS === 'web'
                  ? { 'data-button': 'true', className: 'clickable' }
                  : {})}
              >
                <Ionicons name="location" size={18} color={colors.primary} />
                <Text style={styles.quickDestinationText}>{dest.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Floating Form Card */}
      <Animated.View
        style={[
          styles.formCard,
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: formAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [isMobile ? 400 : 500, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.formCardContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <LinearGradient
                colors={[colors.primary, colors.primaryLight]}
                style={styles.headerIcon}
              >
                <Ionicons name="airplane" size={24} color="#FFFFFF" />
              </LinearGradient>
              <Text style={styles.title}>Plan Your Trip</Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={toggleForm}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons name="close" size={24} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Destination Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Destination</Text>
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
                />
                {destination.length > 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      setDestination('')
                      setShowSuggestions(false)
                    }}
                    style={styles.clearButton}
                  >
                    <Ionicons name="close-circle" size={20} color="#999" />
                  </TouchableOpacity>
                )}
              </View>
              {showSuggestions && suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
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
            <View style={[styles.row, isMobile && styles.rowMobile]}>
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
              <Text style={styles.label}>Guests</Text>
              <View style={styles.guestsContainer}>
                <TouchableOpacity
                  style={styles.guestButton}
                  onPress={() => adjustGuests(-1)}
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
                  <Text style={styles.guestCount}>{guests}</Text>
                  <Text style={styles.guestLabel}>guests</Text>
                </View>
                <TouchableOpacity
                  style={styles.guestButton}
                  onPress={() => adjustGuests(1)}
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
              <Text style={styles.label}>Trip Type</Text>
              <View
                style={[
                  styles.tripTypeContainer,
                  isMobile && styles.tripTypeContainerMobile,
                ]}
              >
                {tripTypes.map(type => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.tripTypeButton,
                      tripType === type.id && styles.tripTypeButtonActive,
                    ]}
                    onPress={() => setTripType(type.id)}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    {tripType === type.id && (
                      <LinearGradient
                        colors={[colors.primary, colors.primaryLight]}
                        style={StyleSheet.absoluteFill}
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
            <TouchableOpacity
              style={styles.searchButton}
              onPress={handleSearch}
              activeOpacity={0.85}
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
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: isMobile ? height * 0.9 : 700,
    position: 'relative',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  mapContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  mapControls: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    zIndex: 10,
  },
  mapControlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#FFFFFF',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  mapControlText: {
    ...typography.buttonSmall,
    color: colors.primary,
    fontWeight: '600',
  },
  quickDestinations: {
    position: 'absolute',
    bottom: isMobile ? 280 : 200,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
    zIndex: 10,
  },
  quickDestinationsTitle: {
    ...typography.label,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  quickDestinationsList: {
    gap: spacing.sm,
  },
  quickDestinationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    ...shadows.sm,
  },
  quickDestinationText: {
    ...typography.buttonSmall,
    color: colors.text.primary,
    fontWeight: '600',
  },
  formCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    ...shadows.xl,
    maxHeight: isMobile ? '70%' : '60%',
  },
  formCardContent: {
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '900',
    fontSize: 28,
  },
  closeButton: {
    padding: spacing.xs,
  },
  scrollContent: {
    paddingBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.lg,
    position: 'relative',
  },
  label: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    fontWeight: '700',
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border.light,
    paddingHorizontal: spacing.md,
    minHeight: isMobile ? 56 : 64,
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
  rowMobile: {
    flexDirection: 'column',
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
    minHeight: isMobile ? 56 : 64,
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
  tripTypeContainerMobile: {
    flexDirection: 'column',
  },
  tripTypeButton: {
    flex: isMobile ? 1 : undefined,
    minWidth: isMobile ? '100%' : 100,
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
    fontSize: 18,
  },
  mapPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F0F9F5',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
  },
  mapPlaceholderText: {
    ...typography.h5,
    color: colors.text.primary,
    marginTop: spacing.md,
    fontWeight: '700',
  },
  mapPlaceholderSubtext: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: spacing.sm,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
})
