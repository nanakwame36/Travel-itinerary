import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Keyboard,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native'

import { searchDestinations } from '../api/destinations'
import { createTrip, generateItinerary } from '../api/trips'
import { getUnsplashImage } from '../utils/unsplash'
import AppHeader from '../components/AppHeader'
import BottomNavigation from '../components/BottomNavigation'
import BudgetSelector from '../components/BudgetSelector'
import Calendar from '../components/Calendar'
import DestinationSuggestions from '../components/DestinationSuggestions'
import EnhancedInterestSelector from '../components/EnhancedInterestSelector'
import PaceSelector from '../components/PaceSelector'
import SafeText from '../components/SafeText'
import { useAuth } from '../context/AuthContext'
import {
  updateUserInterests,
} from '../services/userPreferencesService'
import { typography, colors, spacing, borderRadius, shadows } from '../utils/typography'

const { width } = Dimensions.get('window')
const isMobile = width < 768

export default function CreateTripScreen({ navigation, route }) {
  const { user } = useAuth()
  const { destination: preSelectedDestination, searchData } = route.params || {}

  // Form fields
  const [tripName, setTripName] = useState('')
  const [destination, setDestination] = useState(
    preSelectedDestination?.name || searchData?.destination || ''
  )
  const [startDate, setStartDate] = useState(searchData?.startDate || '')
  const [endDate, setEndDate] = useState(searchData?.endDate || '')
  const [notes, setNotes] = useState('')

  // Destination search
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [destinationInputFocused, setDestinationInputFocused] = useState(false)
  const [selectedDestinationData, setSelectedDestinationData] = useState(null)
  const destinationInputRef = useRef(null)
  const debounceTimer = useRef(null)
  const isSelectingRef = useRef(false)
  const blurTimeoutRef = useRef(null)

  // AI Generation fields
  const [groupSize, setGroupSize] = useState(searchData?.guests?.toString() || '1')
  const [interests, setInterests] = useState([])
  const [budget, setBudget] = useState('medium')
  const [pace, setPace] = useState('moderate')
  const [isGenerating, setIsGenerating] = useState(false)
  const [showAIOptions, setShowAIOptions] = useState(false)
  const [userPreferences, setUserPreferences] = useState(null)
  const [tripType, setTripType] = useState('leisure') // Add trip type state

  // Initialize from route params
  useEffect(() => {
    if (searchData) {
      setDestination(searchData.destination || '')
      setStartDate(searchData.startDate || '')
      setEndDate(searchData.endDate || '')
      if (searchData.guests) {
        setGroupSize(searchData.guests.toString())
      }
    }
  }, [searchData])

  // Destination search handler - fast and responsive
  // Memoize to prevent unnecessary re-renders
  const handleDestinationChange = useCallback((text) => {
    // Allow letters, spaces, commas, hyphens, and apostrophes for city names
    // Remove only problematic characters that could cause issues
    const filteredText = text.replace(/[^a-zA-Z\s,\-']/g, '')

    // If user is typing and it's different from selected destination, clear selection
    if (selectedDestinationData) {
      const selectedLabel =
        selectedDestinationData.display_name ||
        (selectedDestinationData.city_name && selectedDestinationData.country
          ? `${selectedDestinationData.city_name} ${selectedDestinationData.country}`
          : selectedDestinationData.city_name || selectedDestinationData.name || '')

      // If the typed text doesn't match the selected destination, clear selection
      if (filteredText.trim() !== selectedLabel.trim()) {
        setSelectedDestinationData(null)
      } else {
        // If it matches, don't show suggestions
        setDestination(filteredText)
        return
      }
    }

    // Update state with filtered text
    setDestination(filteredText)

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    // Show suggestions dropdown immediately when user starts typing (even with 1 char)
    // But only if no destination is selected
    if (filteredText && filteredText.length >= 1 && !selectedDestinationData) {
      setShowSuggestions(true)
    }

    if (!filteredText || filteredText.length < 1) {
      setSuggestions([])
      setShowSuggestions(false)
      setIsLoadingSuggestions(false)
      setSelectedDestinationData(null) // Clear selection when input is cleared
      return
    }

    setIsLoadingSuggestions(true)

    // Faster debounce (100ms) for more responsive suggestions
    debounceTimer.current = setTimeout(async () => {
      try {
        const results = await searchDestinations(filteredText.trim(), {
          forceRefresh: false,
        })
        setSuggestions(results.slice(0, 10)) // Show more suggestions
        setShowSuggestions(results.length > 0 || isLoadingSuggestions)
      } catch (error) {
        // Silently handle errors - don't show alerts or console errors for search failures
        // Just clear suggestions and keep dropdown closed
        setSuggestions([])
        setShowSuggestions(false)
      } finally {
        setIsLoadingSuggestions(false)
      }
    }, 100) // Reduced to 100ms for faster response
  }, [selectedDestinationData, isLoadingSuggestions])

  const handleDestinationSelect = useCallback((selected) => {
    // Validate selected item first
    if (!selected || typeof selected !== 'object') {
      console.warn('[CreateTripScreen] Invalid destination selected:', selected)
      setShowSuggestions(false)
      setSuggestions([])
      return
    }

    // Mark that we're selecting IMMEDIATELY to prevent blur handlers from interfering
    isSelectingRef.current = true
    
    // Clear any pending blur timeout
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current)
      blurTimeoutRef.current = null
    }
    
    // CRITICAL: Prevent input from blurring by keeping it focused
    // Do this BEFORE any state updates
    if (destinationInputRef.current) {
      // Ensure input stays focused during selection
      destinationInputRef.current.focus()
    }

    // Safely construct label with proper validation FIRST (before clearing state)
    let label = ''
    if (selected.display_name && typeof selected.display_name === 'string') {
      label = selected.display_name.trim()
    } else if (selected.city_name && typeof selected.city_name === 'string') {
      const city = selected.city_name.trim()
      const country =
        selected.country && typeof selected.country === 'string'
          ? selected.country.trim()
          : ''
      // Use space instead of comma to avoid text node issues
      label = country ? `${city} ${country}` : city
    } else if (selected.name && typeof selected.name === 'string') {
      label = selected.name.trim()
    }

    // Validate label before proceeding
    if (!label || label.length === 0) {
      console.warn('[CreateTripScreen] Empty label for destination:', selected)
      setShowSuggestions(false)
      setSuggestions([])
      isSelectingRef.current = false
      return
    }

    // Dismiss keyboard first
    if (Platform.OS !== 'web') {
      Keyboard.dismiss()
    }

    // Set the destination and selected data IMMEDIATELY (synchronously)
    // This prevents the input from re-rendering with old value
    
    // CRITICAL: Clear any pending blur timeout FIRST
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current)
      blurTimeoutRef.current = null
    }
    
    // Batch all state updates together to prevent multiple re-renders
    setDestination(label)
    setSelectedDestinationData(selected)
    setShowSuggestions(false)
    setDestinationInputFocused(false)
    setSuggestions([])

    // Blur the input AFTER a delay to ensure selection is complete
    // Use requestAnimationFrame to ensure state updates are applied first
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (destinationInputRef.current) {
          destinationInputRef.current.blur()
        }
        
        // Reset selection flag after blur completes
        setTimeout(() => {
          isSelectingRef.current = false
        }, 200)
      }, 200)
    })
  }, [])

  const handleSave = async () => {
    if (!tripName.trim() || !destination.trim() || !startDate || !endDate) {
      if (Platform.OS === 'web') {
        window.alert('Error: Please fill in all required fields')
      } else {
        Alert.alert('Error', 'Please fill in all required fields')
      }
      return
    }

    if (new Date(startDate) > new Date(endDate)) {
      if (Platform.OS === 'web') {
        window.alert('Error: End date must be after start date')
      } else {
        Alert.alert('Error', 'End date must be after start date')
      }
      return
    }

    if (!user) {
      if (Platform.OS === 'web') {
        window.alert('Error: Please sign in to create a trip')
      } else {
        Alert.alert('Error', 'Please sign in to create a trip')
      }
      return
    }

    try {
      // Optionally generate cover image from destination
      let coverImageUrl = null
      try {
        coverImageUrl = await getUnsplashImage(destination.trim().toLowerCase())
      } catch (imageError) {
        console.warn('Failed to generate cover image:', imageError)
        // Continue without image
      }

      const newTrip = {
        userId: user.id,
        title: tripName.trim(),
        destination: destination.trim(),
        start_date: startDate,
        end_date: endDate,
        description: notes.trim(),
        cover_image_url: coverImageUrl,
      }

      const createdTrip = await createTrip(newTrip)

      // Navigate to Trips screen to show the newly created trip
      if (Platform.OS === 'web') {
        const viewTrip = window.confirm(
          'Success! Your trip has been created successfully.\n\nClick OK to view your trips, or Cancel to stay here.'
        )
        if (viewTrip) {
          navigation.navigate('Trips')
        }
      } else {
        Alert.alert('Success!', 'Your trip has been created successfully.', [
          {
            text: 'View Trip',
            onPress: () => {
              navigation.navigate('Trips')
            },
          },
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ])
      }
    } catch (error) {
      console.error('Error creating trip:', error)
      const errorMessage = error?.message || 'Failed to create trip. Please try again.'
      if (Platform.OS === 'web') {
        window.alert(`Error: ${errorMessage}`)
      } else {
        Alert.alert('Error', errorMessage)
      }
    }
  }

  const handleGenerateAI = async () => {
    if (!tripName.trim() || !destination.trim() || !startDate || !endDate) {
      Alert.alert('Error', 'Please fill in all required fields first')
      return
    }

    if (!user) {
      Alert.alert('Error', 'Please sign in to generate an itinerary')
      return
    }

    setIsGenerating(true)

    try {
      const start = new Date(startDate)
      const end = new Date(endDate)
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1

      const requirements = {
        destination: destination.trim(),
        startDate,
        endDate,
        groupSize: parseInt(groupSize) || 1,
        interests: interests.length > 0 ? interests : ['culture', 'food'], // Default interests
        budget: budget || 'medium',
        pace: pace || 'moderate',
        userId: user.id,
      }

      const result = await generateItinerary(requirements)

      // The backend already saves the trip if userId is provided
      // But we need to get the trip ID to navigate to it
      let tripId = result.tripId

      // If backend didn't save it, create it ourselves
      if (!tripId) {
        const newTrip = {
          userId: user.id,
          title: tripName.trim(),
          destination: destination.trim(),
          start_date: startDate,
          end_date: endDate,
          description: notes.trim() || 'AI-generated itinerary',
          itinerary_data: result, // Store full itinerary data
        }

        const createdTrip = await createTrip(newTrip)
        tripId = createdTrip.id
      }

      Alert.alert('Success! ', 'Your AI-generated itinerary has been created!', [
        {
          text: 'View Itinerary',
          onPress: () => {
            // Navigate to Trips screen first, then to Itinerary
            navigation.navigate('Trips')
            // Small delay to ensure trips list is loaded
            setTimeout(() => {
              navigation.navigate('Itinerary', {
                trip: {
                  id: tripId,
                  title: tripName.trim(),
                  destination: destination.trim(),
                  start_date: startDate,
                  end_date: endDate,
                  itinerary_data: result,
                },
              })
            }, 500)
          },
        },
        {
          text: 'OK',
          onPress: () => navigation.navigate('Trips'),
        },
      ])
    } catch (error) {
      console.error('Error generating itinerary:', error)
      Alert.alert(
        'Error',
        error.message ||
          'Failed to generate itinerary. Please check your connection and try again.'
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const renderSuggestions = useMemo(() => {
    // Don't show suggestions if a destination is already selected
    if (selectedDestinationData) {
      return null
    }

    if (!showSuggestions || (suggestions.length === 0 && !isLoadingSuggestions)) {
      return null
    }

    const suggestionsContent = (
      <DestinationSuggestions
        suggestions={suggestions}
        onSelect={handleDestinationSelect}
        isLoading={isLoadingSuggestions}
      />
    )

    if (isMobile || Platform.OS !== 'web') {
      // Only show modal if we have suggestions and not currently selecting
      const shouldShow = showSuggestions && 
                        (suggestions.length > 0 || isLoadingSuggestions) && 
                        !selectedDestinationData
      
      return (
        <Modal
          visible={shouldShow}
          transparent={true}
          animationType="none"
          onRequestClose={() => {
            if (!isSelectingRef.current) {
              if (Platform.OS !== 'web') {
                Keyboard.dismiss()
              }
              setShowSuggestions(false)
              setSuggestions([])
              setDestinationInputFocused(false)
            }
          }}
        >
          <View 
            style={styles.modalOverlay}
            pointerEvents="box-none"
          >
            <TouchableWithoutFeedback
              onPress={() => {
                if (!isSelectingRef.current) {
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                  setShowSuggestions(false)
                  setSuggestions([])
                  setDestinationInputFocused(false)
                }
              }}
            >
              <View style={styles.modalOverlayTouchable} />
            </TouchableWithoutFeedback>
            <View 
              style={styles.modalContent}
              pointerEvents="auto"
            >
              {suggestionsContent}
            </View>
          </View>
        </Modal>
      )
    }

    return <View style={styles.suggestionsWrapper}>{suggestionsContent}</View>
  }, [showSuggestions, suggestions, isLoadingSuggestions, selectedDestinationData, handleDestinationSelect, isMobile])

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' && <AppHeader navigation={navigation} />}
      {/* Header */}
      <View style={styles.header}>
        <SafeText style={styles.headerTitle}>Create New Trip</SafeText>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={Platform.OS !== 'web' ? { paddingBottom: 100 } : undefined}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
        scrollEnabled={true}
      >
        <View style={styles.form}>
          {/* Trip Name */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={colors.primary}
                style={[styles.icon, { marginRight: spacing.sm }]}
              />
              <TextInput
                style={styles.input}
                placeholder="Trip Name (e.g., Summer Vacation 2024)"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={tripName}
                onChangeText={setTripName}
                returnKeyType="next"
                onSubmitEditing={() => {
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                }}
              />
            </View>
          </View>

          {/* Destination Input with Suggestions */}
          <View style={styles.inputGroup}>
            <View
              style={[
                styles.inputContainer,
                destinationInputFocused && styles.inputContainerFocused,
              ]}
            >
              <Ionicons
                name="location-outline"
                size={20}
                color={colors.primary}
                style={[styles.icon, { marginRight: spacing.sm }]}
              />
              <TextInput
                ref={destinationInputRef}
                style={styles.input}
                placeholder="Where do you want to go?"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={destination}
                onChangeText={handleDestinationChange}
                onFocus={() => {
                  // Don't show suggestions if a destination is already selected
                  if (selectedDestinationData) {
                    return
                  }

                  setDestinationInputFocused(true)
                  // Show suggestions if we have them or if user has typed something
                  if (
                    suggestions.length > 0 ||
                    (destination.length >= 1 && !selectedDestinationData)
                  ) {
                    setShowSuggestions(true)
                  }
                }}
                onBlur={e => {
                  // CRITICAL: If we're selecting, prevent blur completely
                  if (isSelectingRef.current) {
                    // Immediately refocus to prevent blur
                    setTimeout(() => {
                      if (isSelectingRef.current && destinationInputRef.current) {
                        destinationInputRef.current.focus()
                      }
                    }, 0)
                    return
                  }
                  
                  // Only close suggestions if we're not in the middle of selecting
                  // Use a longer delay to allow selection to complete
                  // Clear any existing blur timeout
                  if (blurTimeoutRef.current) {
                    clearTimeout(blurTimeoutRef.current)
                  }
                  
                  blurTimeoutRef.current = setTimeout(() => {
                    // Double-check that we're still not selecting
                    // This prevents race conditions
                    if (!isSelectingRef.current && !selectedDestinationData) {
                      setDestinationInputFocused(false)
                      setShowSuggestions(false)
                    }
                    blurTimeoutRef.current = null
                  }, 800) // Increased delay to ensure selection completes
                }}
                autoComplete="off"
                autoCorrect={false}
                autoCapitalize="words"
                keyboardType="default"
                returnKeyType="search"
                onSubmitEditing={() => {
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                  if (destinationInputRef.current && !isSelectingRef.current) {
                    destinationInputRef.current.blur()
                  }
                }}
                blurOnSubmit={false}
              />
            </View>
            {renderSuggestions}
          </View>

          {/* Date Range - Single Calendar for Start and End Date */}
          <View style={styles.inputGroup}>
            <SafeText style={styles.sectionLabel}>Trip Dates</SafeText>
            <View style={styles.calendarContainer}>
              <Calendar
                mode="range"
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={date => {
                  setStartDate(date)
                  // If end date is before new start date, clear it
                  if (endDate && date && new Date(endDate) < new Date(date)) {
                    setEndDate('')
                  }
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                }}
                onEndDateChange={date => {
                  setEndDate(date)
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                }}
                minDate={new Date().toISOString().split('T')[0]}
                showHeader={true}
                showTodayButton={false}
                compact={false}
                placeholder="Select date range"
              />
            </View>
            {(startDate || endDate) && (
              <View style={styles.dateRangeDisplay}>
                <View style={styles.dateDisplayItem}>
                  <SafeText style={styles.dateDisplayLabel}>Start:</SafeText>
                  <SafeText style={styles.dateDisplayValue}>
                    {startDate
                      ? (() => {
                          try {
                            const date = new Date(startDate)
                            if (isNaN(date.getTime())) return 'Invalid date'
                            // Use format without periods to avoid text node issues
                            const month = date
                              .toLocaleDateString('en-US', { month: 'short' })
                              .replace('.', '')
                            const day = date.getDate()
                            const year = date.getFullYear()
                            // Ensure no periods in the final string
                            return `${month} ${day} ${year}`.replace(/\./g, '')
                          } catch (e) {
                            return 'Not selected'
                          }
                        })()
                      : 'Not selected'}
                  </SafeText>
                </View>
                <View style={[styles.dateDisplayItem, { marginRight: 0 }]}>
                  <SafeText style={styles.dateDisplayLabel}>End:</SafeText>
                  <SafeText style={styles.dateDisplayValue}>
                    {endDate
                      ? (() => {
                          try {
                            const date = new Date(endDate)
                            if (isNaN(date.getTime())) return 'Invalid date'
                            // Use format without periods to avoid text node issues
                            const month = date
                              .toLocaleDateString('en-US', { month: 'short' })
                              .replace('.', '')
                            const day = date.getDate()
                            const year = date.getFullYear()
                            // Ensure no periods in the final string
                            return `${month} ${day} ${year}`.replace(/\./g, '')
                          } catch (e) {
                            return 'Not selected'
                          }
                        })()
                      : 'Not selected'}
                  </SafeText>
                </View>
              </View>
            )}
          </View>

          {/* Group Size */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="people-outline"
                size={20}
                color={colors.primary}
                style={[styles.icon, { marginRight: spacing.sm }]}
              />
              <TextInput
                style={styles.input}
                placeholder="Number of travelers"
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={groupSize}
                onChangeText={text => {
                  // Only allow numbers between 1-100
                  const numericText = text.replace(/[^0-9]/g, '')
                  if (numericText === '' || (parseInt(numericText) >= 1 && parseInt(numericText) <= 100)) {
                    setGroupSize(numericText)
                  }
                }}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                }}
              />
            </View>
          </View>

          {/* Trip Type Selector */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="flag-outline"
                size={20}
                color={colors.primary}
                style={[styles.icon, { marginRight: spacing.sm }]}
              />
              <View style={styles.tripTypeSelector}>
                {[
                  { id: 'leisure', label: 'Leisure', icon: 'sunny-outline' },
                  { id: 'business', label: 'Business', icon: 'briefcase-outline' },
                  { id: 'adventure', label: 'Adventure', icon: 'compass-outline' },
                  { id: 'romantic', label: 'Romantic', icon: 'heart-outline' },
                ].map((type, index) => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.tripTypeButton,
                      tripType === type.id && styles.tripTypeButtonActive,
                      index > 0 && { marginLeft: spacing.xs },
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
                    <View style={styles.tripTypeButtonContent}>
                      <Ionicons
                        name={type.icon}
                        size={18}
                        color={
                          tripType === type.id ? '#FFFFFF' : 'rgba(255, 255, 255, 0.7)'
                        }
                        style={{ marginRight: spacing.xs }}
                      />
                      <SafeText
                        style={[
                          styles.tripTypeText,
                          tripType === type.id && styles.tripTypeTextActive,
                        ]}
                      >
                        {type.label}
                      </SafeText>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Enhanced Interest Selector with Contextual Suggestions */}
          <EnhancedInterestSelector
            selected={interests}
            onChange={newInterests => {
              setInterests(newInterests)
              // Save preferences as user selects
              if (user?.id) {
                updateUserInterests(user.id, newInterests).catch(console.error)
              }
            }}
            tripType={tripType}
            destination={selectedDestinationData?.city_name || destination}
            userPreferences={userPreferences}
            showContextualSuggestions={true}
          />

          <BudgetSelector selected={budget} onChange={setBudget} />

          <PaceSelector selected={pace} onChange={setPace} />

          {/* Notes */}
          <View style={styles.inputGroup}>
            <View style={styles.inputContainer}>
              <Ionicons
                name="document-outline"
                size={20}
                color={colors.primary}
                style={[styles.icon, { marginRight: spacing.sm }]}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add any notes about your trip..."
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (Platform.OS !== 'web') {
                    Keyboard.dismiss()
                  }
                }}
              />
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            style={[styles.saveButton, styles.aiButton]}
            onPress={handleGenerateAI}
            disabled={isGenerating}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            {isGenerating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons
                  name="sparkles"
                  size={20}
                  color="#fff"
                  style={styles.buttonIcon}
                />
                <SafeText style={styles.saveButtonText}>Generate AI Itinerary</SafeText>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, styles.manualButton]}
            onPress={handleSave}
            {...(Platform.OS === 'web'
              ? { 'data-button': 'true', className: 'clickable' }
              : {})}
          >
            <SafeText style={styles.saveButtonText}>Create Trip Manually</SafeText>
          </TouchableOpacity>
        </View>
      </ScrollView>
      {Platform.OS !== 'web' && <BottomNavigation />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: Platform.OS === 'web' ? spacing.xl : spacing.lg,
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
  },
  inputGroup: {
    marginBottom: spacing.lg,
    position: 'relative',
    zIndex: 1,
  },
  dateInputGroup: {
    marginBottom: spacing.lg,
    position: 'relative',
    zIndex: 2,
  },
  sectionLabel: {
    ...typography.h3,
    color: '#FFFFFF',
    marginBottom: spacing.md,
    fontSize: 18,
    fontWeight: '600',
  },
  // dateLabel removed - duplicate (see line 929)
  dateRangeDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: borderRadius.md,
  },
  dateDisplayItem: {
    flex: 1,
    marginRight: spacing.md,
  },
  dateDisplayLabel: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: spacing.xs,
    fontSize: 12,
  },
  dateDisplayValue: {
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...shadows.sm,
  },
  inputContainerFocused: {
    borderColor: colors.primary,
    backgroundColor: '#0F0F0F',
  },
  icon: {
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: '#FFFFFF',
    fontSize: 16,
    padding: 0,
    margin: 0,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  suggestionsWrapper: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: spacing.xs,
    zIndex: 1000,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-start',
    paddingTop: 100,
    zIndex: 9999,
  },
  modalOverlayTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: spacing.md,
    maxHeight: '70%',
    zIndex: 10000,
    marginTop: 'auto',
  },
  row: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  rowMobile: {
    flexDirection: 'column',
  },
  halfWidth: {
    flex: 1,
    ...(isMobile && {
      flex: 1,
      width: '100%',
    }),
  },
  dateLabel: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: spacing.sm,
    fontSize: 14,
    fontWeight: '500',
  },
  calendarContainer: {
    backgroundColor: '#0A0A0A',
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: spacing.md,
    ...shadows.sm,
    zIndex: 1,
    position: 'relative',
  },
  saveButton: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    ...shadows.lg,
  },
  aiButton: {
    backgroundColor: '#6C5CE7',
  },
  manualButton: {
    backgroundColor: colors.primary,
  },
  saveButtonText: {
    ...typography.button,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonIcon: {
    marginRight: spacing.xs,
  },
  header: {
    paddingHorizontal: Platform.OS === 'web' ? spacing.xl : spacing.lg,
    paddingTop: Platform.OS === 'web' ? spacing.xl : spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: '#000000',
    borderBottomWidth: 2,
    borderBottomColor: colors.primary + '40',
  },
  headerTitle: {
    ...typography.h2,
    color: colors.primary,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  tripTypeSelector: {
    flexDirection: 'row',
    flex: 1,
    marginLeft: spacing.xs,
  },
  tripTypeButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    overflow: 'hidden',
    position: 'relative',
  },
  tripTypeButtonActive: {
    borderColor: colors.primary,
  },
  tripTypeButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripTypeText: {
    ...typography.body,
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '500',
  },
  tripTypeTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
})
