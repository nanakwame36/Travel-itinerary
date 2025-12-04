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

const { width } = Dimensions.get('window')
const isMobile = width < 768

const STEPS = [
  { id: 1, title: 'Destination & Dates', icon: 'location' },
  { id: 2, title: 'Guests & Trip Type', icon: 'people' },
  { id: 3, title: 'Preferences', icon: 'options' },
]

export default function PlanTripWizard({ onSearch }) {
  const [currentStep, setCurrentStep] = useState(1)
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [tripType, setTripType] = useState('leisure')
  const [interests, setInterests] = useState([])
  const [budget, setBudget] = useState('medium')
  const [pace, setPace] = useState('moderate')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [focusedInput, setFocusedInput] = useState(null)

  const slideAnim = useRef(new Animated.Value(0)).current
  const fadeAnim = useRef(new Animated.Value(1)).current
  const debounceTimer = useRef(null)

  useEffect(() => {
    // Slide animation when step changes
    fadeAnim.setValue(0)
    slideAnim.setValue(50)
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start()
  }, [currentStep])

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
        console.error('Destination search error (PlanTripWizard):', error)
        setSuggestions([])
        setShowSuggestions(false)
      }
    }, 300)
  }

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1)
    } else {
      handleFinish()
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleFinish = () => {
    if (onSearch) {
      onSearch({
        destination,
        startDate,
        endDate,
        guests,
        tripType,
        interests,
        budget,
        pace,
      })
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return destination.trim() && startDate && endDate
      case 2:
        return guests > 0 && tripType
      case 3:
        return true // Preferences are optional
      default:
        return false
    }
  }

  const tripTypes = [
    { id: 'leisure', label: 'Leisure', icon: 'sunny-outline' },
    { id: 'business', label: 'Business', icon: 'briefcase-outline' },
    { id: 'adventure', label: 'Adventure', icon: 'bicycle-outline' },
    { id: 'romantic', label: 'Romantic', icon: 'heart-outline' },
  ]

  const interestOptions = [
    'Food & Dining',
    'Culture & History',
    'Adventure & Sports',
    'Beach & Relaxation',
    'Nightlife',
    'Shopping',
    'Nature & Wildlife',
    'Art & Museums',
  ]

  const budgetOptions = [
    { id: 'budget', label: 'Budget', icon: 'wallet-outline' },
    { id: 'medium', label: 'Medium', icon: 'cash-outline' },
    { id: 'luxury', label: 'Luxury', icon: 'diamond-outline' },
  ]

  const paceOptions = [
    { id: 'relaxed', label: 'Relaxed', icon: 'time-outline' },
    { id: 'moderate', label: 'Moderate', icon: 'walk-outline' },
    { id: 'fast', label: 'Fast-paced', icon: 'flash-outline' },
  ]

  const toggleInterest = interest => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest))
    } else {
      setInterests([...interests, interest])
    }
  }

  const adjustGuests = delta => {
    setGuests(Math.max(1, Math.min(20, guests + delta)))
  }

  const progress = (currentStep / STEPS.length) * 100

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Destination *</Text>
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
          </View>
        )

      case 2:
        return (
          <View style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Number of Guests *</Text>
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
                    size={32}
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
                    size={32}
                    color={guests >= 20 ? '#CCC' : colors.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Trip Type *</Text>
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
                      size={24}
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
          </View>
        )

      case 3:
        return (
          <View style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Interests (Optional)</Text>
              <View style={styles.interestsContainer}>
                {interestOptions.map(interest => (
                  <TouchableOpacity
                    key={interest}
                    style={[
                      styles.interestChip,
                      interests.includes(interest) && styles.interestChipActive,
                    ]}
                    onPress={() => toggleInterest(interest)}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    {interests.includes(interest) && (
                      <LinearGradient
                        colors={[colors.primary, colors.primaryLight]}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    <Text
                      style={[
                        styles.interestText,
                        interests.includes(interest) && styles.interestTextActive,
                      ]}
                    >
                      {interest}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Budget</Text>
              <View style={styles.optionsContainer}>
                {budgetOptions.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.optionButton,
                      budget === option.id && styles.optionButtonActive,
                    ]}
                    onPress={() => setBudget(option.id)}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    {budget === option.id && (
                      <LinearGradient
                        colors={[colors.primary, colors.primaryLight]}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    <Ionicons
                      name={option.icon}
                      size={24}
                      color={budget === option.id ? '#FFFFFF' : '#666'}
                    />
                    <Text
                      style={[
                        styles.optionText,
                        budget === option.id && styles.optionTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Pace</Text>
              <View style={styles.optionsContainer}>
                {paceOptions.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.optionButton,
                      pace === option.id && styles.optionButtonActive,
                    ]}
                    onPress={() => setPace(option.id)}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    {pace === option.id && (
                      <LinearGradient
                        colors={[colors.primary, colors.primaryLight]}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    <Ionicons
                      name={option.icon}
                      size={24}
                      color={pace === option.id ? '#FFFFFF' : '#666'}
                    />
                    <Text
                      style={[
                        styles.optionText,
                        pace === option.id && styles.optionTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )

      default:
        return null
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Plan Your Trip</Text>
          <Text style={styles.subtitle}>
            Step {currentStep} of {STEPS.length}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: `${progress}%`,
                },
              ]}
            />
          </View>
          <View style={styles.stepIndicators}>
            {STEPS.map(step => (
              <View
                key={step.id}
                style={[
                  styles.stepIndicator,
                  currentStep >= step.id && styles.stepIndicatorActive,
                ]}
              >
                <Ionicons
                  name={step.icon}
                  size={20}
                  color={currentStep >= step.id ? '#FFFFFF' : '#999'}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Step Content */}
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {renderStepContent()}
          </ScrollView>
        </Animated.View>

        {/* Navigation Buttons */}
        <View style={styles.navigation}>
          {currentStep > 1 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons name="arrow-back" size={20} color={colors.primary} />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <View style={styles.spacer} />
          {currentStep < STEPS.length && (
            <TouchableOpacity
              style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
              onPress={handleNext}
              disabled={!canProceed()}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Text style={styles.nextButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          )}
          {currentStep === STEPS.length && (
            <TouchableOpacity
              style={styles.finishButton}
              onPress={handleFinish}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryLight]}
                style={styles.finishButtonGradient}
              >
                <Text style={styles.finishButtonText}>Search Trips</Text>
                <Ionicons name="search" size={20} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: isMobile ? spacing.md : spacing.xl,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl + 4,
    padding: isMobile ? spacing.lg : spacing.xl + spacing.md,
    ...shadows.xl,
    borderWidth: 1,
    borderColor: 'rgba(20, 164, 108, 0.1)',
    maxWidth: 700,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  title: {
    ...typography.h2,
    color: colors.text.primary,
    fontSize: isMobile ? 32 : 40,
    fontWeight: '900',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    fontSize: 16,
  },
  progressContainer: {
    marginBottom: spacing.xl,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.border.light,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
  },
  stepIndicators: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  stepIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  stepIndicatorActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  contentContainer: {
    minHeight: isMobile ? 300 : 400,
    marginBottom: spacing.xl,
  },
  scrollContent: {
    flexGrow: 1,
  },
  stepContent: {
    width: '100%',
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
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border.light,
    minHeight: 80,
  },
  guestButton: {
    padding: spacing.sm,
    minWidth: 50,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestCountContainer: {
    alignItems: 'center',
    minWidth: 80,
  },
  guestCount: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '700',
    fontSize: 32,
  },
  guestLabel: {
    ...typography.body,
    color: colors.text.secondary,
    marginTop: 4,
    fontSize: 14,
  },
  tripTypeContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  tripTypeContainerMobile: {
    flexDirection: 'column',
  },
  tripTypeButton: {
    flex: isMobile ? 1 : undefined,
    minWidth: isMobile ? '100%' : 120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: '#FAFAFA',
    borderWidth: 2,
    borderColor: colors.border.light,
    minHeight: 60,
    overflow: 'hidden',
    position: 'relative',
  },
  tripTypeButtonActive: {
    borderColor: colors.primary,
    ...shadows.sm,
    shadowColor: colors.primary,
  },
  tripTypeText: {
    ...typography.button,
    color: colors.text.secondary,
    fontWeight: '600',
    fontSize: 15,
  },
  tripTypeTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  interestChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: '#FAFAFA',
    borderWidth: 2,
    borderColor: colors.border.light,
    overflow: 'hidden',
    position: 'relative',
  },
  interestChipActive: {
    borderColor: colors.primary,
  },
  interestText: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  interestTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  optionButton: {
    flex: isMobile ? 1 : undefined,
    minWidth: isMobile ? '100%' : 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: '#FAFAFA',
    borderWidth: 2,
    borderColor: colors.border.light,
    minHeight: 60,
    overflow: 'hidden',
    position: 'relative',
  },
  optionButtonActive: {
    borderColor: colors.primary,
    ...shadows.sm,
    shadowColor: colors.primary,
  },
  optionText: {
    ...typography.buttonSmall,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  optionTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  spacer: {
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: '#FFFFFF',
  },
  backButtonText: {
    ...typography.button,
    color: colors.primary,
    fontWeight: '700',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary,
    ...shadows.sm,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  finishButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.clickable,
  },
  finishButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
  },
  finishButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
  },
})
