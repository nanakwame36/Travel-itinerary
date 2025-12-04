import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native'

import { searchDestinations } from '../api/destinations'
import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

import Calendar from './Calendar'

const { width, height } = Dimensions.get('window')
const isMobile = width < 768

export default function PlanTripHero({ onSearch }) {
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [tripType, setTripType] = useState('leisure')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [focusedInput, setFocusedInput] = useState(null)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(50)).current
  const parallaxAnim = useRef(new Animated.Value(0)).current
  const debounceTimer = useRef(null)

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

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

    // Debounce backend search
    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await searchDestinations(text.trim(), { forceRefresh: false })
        setSuggestions(results.slice(0, 8))
        setShowSuggestions(results.length > 0)
      } catch (error) {
        console.error('Destination search error (PlanTripHero):', error)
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

  const tripTypes = [
    { id: 'leisure', label: 'Leisure', icon: 'sunny-outline' },
    { id: 'business', label: 'Business', icon: 'briefcase-outline' },
    { id: 'adventure', label: 'Adventure', icon: 'bicycle-outline' },
    { id: 'romantic', label: 'Romantic', icon: 'heart-outline' },
  ]

  const adjustGuests = delta => {
    setGuests(Math.max(1, Math.min(20, guests + delta)))
  }

  // Background image - using a scenic travel image (optimized size)
  const backgroundImage =
    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=75&auto=format&fit=crop'

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: backgroundImage }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Dark overlay for readability */}
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.6)']}
          style={styles.overlay}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={[
                styles.content,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Plan Your Trip</Text>
                <Text style={styles.subtitle}>
                  Discover amazing destinations and create unforgettable memories
                </Text>
              </View>

              {/* Form Card */}
              <View style={styles.formCard}>
                <ScrollView
                  style={styles.formScrollView}
                  contentContainerStyle={styles.formScrollContent}
                  showsVerticalScrollIndicator={true}
                  nestedScrollEnabled={true}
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
                              <Ionicons
                                name="location"
                                size={18}
                                color={colors.primary}
                              />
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
          </ScrollView>
        </LinearGradient>
      </ImageBackground>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    minHeight: isMobile ? height * 0.9 : height,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    minHeight: isMobile ? height * 0.9 : 700,
  },
  overlay: {
    flex: 1,
    width: '100%',
    paddingVertical: isMobile ? spacing.xl : spacing.xxxl,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 600,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  title: {
    ...typography.h1,
    color: '#FFFFFF',
    fontSize: isMobile ? 48 : 64,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: spacing.md,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  subtitle: {
    ...typography.bodyLarge,
    color: '#FFFFFF',
    fontSize: isMobile ? 16 : 20,
    textAlign: 'center',
    opacity: 0.95,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  formCard: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl + 8,
    padding: isMobile ? spacing.lg : spacing.xl + spacing.md,
    ...shadows.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    maxHeight: isMobile ? height * 0.75 : height * 0.85,
    ...(Platform.OS === 'web' && {
      backdropFilter: 'blur(20px)',
    }),
  },
  formScrollView: {
    flex: 1,
  },
  formScrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.sm,
  },
  inputGroup: {
    marginBottom: spacing.lg,
    position: 'relative',
    zIndex: 1, // Ensure calendar modal can appear above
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
})
