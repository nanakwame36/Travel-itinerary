import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState, useRef, useEffect } from 'react'
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Platform,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
  Animated,
  Keyboard,
} from 'react-native'

import { searchDestinations, getQuickSuggestions } from '../api/destinations'
import { colors, spacing, borderRadius, shadows } from '../utils/typography'
import { glassmorphismStyle } from '../utils/glassmorphism'
import useTheme from '../hooks/useTheme'

import Calendar from './Calendar'
import DestinationInsights from './DestinationInsights'
import DestinationSuggestions from './DestinationSuggestions'
import SafeText from './SafeText'



const { width } = Dimensions.get('window')
const isMobile = width < 768

/**
 * Premium Minimal Luxury Search Module
 * Modular, flexible, and smart - suggestions don't block other fields
 */
export default function PremiumSearchModule({ onSearch }) {
  const { theme } = useTheme()
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [guests, setGuests] = useState(2)
  const [tripType, setTripType] = useState('leisure')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [activitySuggestions, setActivitySuggestions] = useState([])
  const [bestTimeToVisit, setBestTimeToVisit] = useState(null)
  const [isLoadingActivities, setIsLoadingActivities] = useState(false)
  const [insightsCollapsed, setInsightsCollapsed] = useState(false)
  const [destinationInputFocused, setDestinationInputFocused] = useState(false)
  const [selectedDestination, setSelectedDestination] = useState(null) // Store selected destination for refetching
  const debounceTimer = useRef(null)
  const searchAbortController = useRef(null) // Track active search requests
  const insightsAbortController = useRef(null) // Track active insights requests
  const destinationInputRef = useRef(null)
  const destinationInputLayout = useRef({ x: 0, y: 0, width: 0, height: 0 })
  const isSelectingRef = useRef(false) // Track if we're in the middle of selecting
  const isMountedRef = useRef(true) // Track if component is mounted
  const insightsRef = useRef(null) // Ref for scrolling to insights

  // Animation refs for trip type buttons
  const tripTypeAnimations = useRef({
    leisure: new Animated.Value(1),
    business: new Animated.Value(1),
    adventure: new Animated.Value(1),
    romantic: new Animated.Value(1),
  }).current

  // Trip type configuration with icons
  const tripTypes = [
    { id: 'leisure', label: 'Leisure', icon: 'sunny-outline', activeIcon: 'sunny' },
    {
      id: 'business',
      label: 'Business',
      icon: 'briefcase-outline',
      activeIcon: 'briefcase',
    },
    {
      id: 'adventure',
      label: 'Adventure',
      icon: 'compass-outline',
      activeIcon: 'compass',
    },
    { id: 'romantic', label: 'Romantic', icon: 'heart-outline', activeIcon: 'heart' },
  ]

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      // Clear any pending debounce timers
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
        debounceTimer.current = null
      }
      // Abort any pending search requests
      if (searchAbortController.current) {
        searchAbortController.current.abort()
        searchAbortController.current = null
      }
      // Abort any pending insights requests
      if (insightsAbortController.current) {
        insightsAbortController.current.abort()
        insightsAbortController.current = null
      }
    }
  }, [])

  // Close suggestions when clicking outside
  useEffect(() => {
    if (!showSuggestions) return

    const handleClickOutside = e => {
      // On web, check if click is outside the suggestions
      if (Platform.OS === 'web' && e.target) {
        const target = e.target
        if (
          !target.closest('[data-suggestions-container]') &&
          !target.closest('[data-destination-input]')
        ) {
          setShowSuggestions(false)
        }
      }
    }

    if (Platform.OS === 'web') {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showSuggestions])

  const handleDestinationChange = text => {
    // Filter input: only allow letters (a-z, A-Z) and spaces
    // Remove all special characters, numbers, quotes, etc.
    const filteredText = text.replace(/[^a-zA-Z\s]/g, '')

    // Update state with filtered text
    setDestination(filteredText)

    // Clear existing debounce timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
      debounceTimer.current = null
    }

    // Abort any pending search requests
    if (searchAbortController.current) {
      searchAbortController.current.abort()
      searchAbortController.current = null
    }

    // Show suggestions dropdown immediately when user starts typing (even with 1 char)
    // This helps users see suggestions are loading
    if (filteredText && filteredText.length >= 1) {
      setShowSuggestions(true)
    }

    if (!filteredText || filteredText.length < 1) {
      setSuggestions([])
      setShowSuggestions(false)
      setIsLoadingSuggestions(false)
      return
    }

    // Create new AbortController for this search
    const abortController = new AbortController()
    searchAbortController.current = abortController

    // Show loading state immediately for better UX
    setIsLoadingSuggestions(true)

    // Faster debounce for more responsive feel (100ms instead of 200ms)
    // This makes suggestions appear almost instantly as user types
    debounceTimer.current = setTimeout(async () => {
      // Check if request was aborted or component unmounted (safely check signal)
      if (abortController?.signal?.aborted || !isMountedRef.current) {
        return
      }

      try {
        const results = await searchDestinations(filteredText.trim(), {
          forceRefresh: false,
          signal: abortController?.signal,
        })

        // Double-check component is still mounted and request wasn't aborted
        if (!isMountedRef.current || abortController?.signal?.aborted) {
          return
        }

        setSuggestions(results.slice(0, 10)) // Show more suggestions (10 instead of 8)
        // Always show suggestions dropdown if we have results OR if still loading
        setShowSuggestions(results.length > 0 || isLoadingSuggestions)
      } catch (error) {
        // Ignore abort errors (expected when user types quickly)
        if (error.name === 'AbortError' || abortController?.signal?.aborted) {
          return
        }
        console.error('Destination search error (PremiumSearchModule):', error)

        // Only update state if component is still mounted
        if (isMountedRef.current) {
          setSuggestions([])
          // Keep dropdown open if there's still text (user might be typing)
          setShowSuggestions(filteredText.length > 0)
        }
      } finally {
        // Only update loading state if component is still mounted and request wasn't aborted
        if (isMountedRef.current && !abortController?.signal?.aborted) {
          setIsLoadingSuggestions(false)
        }
      }
    }, 100) // Reduced to 100ms for faster response
  }

  // Fetch insights for current destination and trip type
  const fetchDestinationInsights = async (dest, tripTypeValue) => {
    if (!dest || !dest.lat || !dest.lon) {
      console.log('[PremiumSearchModule] No destination data to fetch insights')
      setActivitySuggestions([])
      setBestTimeToVisit(null)
      return
    }

    // Abort any pending insights requests
    if (insightsAbortController.current) {
      insightsAbortController.current.abort()
      insightsAbortController.current = null
    }

    // Create new AbortController for this request
    const abortController = new AbortController()
    insightsAbortController.current = abortController

    try {
      console.log('[PremiumSearchModule] Fetching insights for:', {
        destination: dest.city_name || dest.name,
        lat: dest.lat,
        lon: dest.lon,
        tripType: tripTypeValue,
      })
      setIsLoadingActivities(true)

      const data = await getQuickSuggestions(
        dest.city_name || dest.name || '',
        dest.lat,
        dest.lon,
        tripTypeValue,
        { signal: abortController.signal }
      )

      // Check if request was aborted or component unmounted (safely check signal)
      if (abortController?.signal?.aborted || !isMountedRef.current) {
        return
      }

      console.log('[PremiumSearchModule] Insights received:', {
        activitiesCount: data.topActivities?.length || 0,
        hasBestTime: !!data.bestTimeToVisit,
        tripType: data.tripType,
        topActivities: data.topActivities,
      })
      // Ensure we're setting the activities correctly
      const activities = data.topActivities || []
      console.log(
        '[PremiumSearchModule] Setting activitySuggestions:',
        activities.length,
        'activities'
      )
      if (activities.length > 0) {
        console.log('[PremiumSearchModule] First activity:', activities[0])
      }
      setActivitySuggestions(activities)
      setBestTimeToVisit(data.bestTimeToVisit || null)
      setInsightsCollapsed(false) // Show insights when destination is selected
    } catch (error) {
      // Ignore abort errors (expected when trip type changes quickly)
      if (error.name === 'AbortError' || abortController?.signal?.aborted) {
        return
      }
      console.error('[PremiumSearchModule] Quick suggestions error:', error)
      console.error('[PremiumSearchModule] Error details:', {
        message: error.message,
        stack: error.stack,
        destination: dest.city_name || dest.name,
        tripType: tripTypeValue,
      })

      // Only update state if component is still mounted
      if (isMountedRef.current) {
        setActivitySuggestions([])
        setBestTimeToVisit(null)
      }
    } finally {
      // Only update loading state if component is still mounted and request wasn't aborted
      if (isMountedRef.current && !abortController?.signal?.aborted) {
        setIsLoadingActivities(false)
      }
    }
  }

  const handleDestinationSelect = async selected => {
    console.log('[PremiumSearchModule] handleDestinationSelect called, closing dropdown')

    // Mark that we're selecting to prevent any focus/blur handlers from interfering
    isSelectingRef.current = true

    // Dismiss keyboard first
    if (Platform.OS !== 'web') {
      Keyboard.dismiss()
    }

    // Close dropdown immediately - use multiple state updates to ensure it closes
    setShowSuggestions(false)
    setDestinationInputFocused(false)
    setSuggestions([]) // Clear suggestions immediately

    // Blur the input to ensure keyboard stays dismissed
    if (destinationInputRef.current) {
      destinationInputRef.current.blur()
    }

    const label =
      selected.display_name ||
      (selected.city_name && selected.country
        ? `${selected.city_name}, ${selected.country}`
        : selected.city_name || selected.name || '')

    setDestination(label)

    // Store selected destination for refetching when trip type changes
    const destData = {
      city_name: selected.city_name || selected.name || '',
      name: selected.name || selected.city_name || '',
      lat: selected.lat,
      lon: selected.lon,
      country: selected.country,
    }
    setSelectedDestination(destData)

    // Fetch quick activity suggestions for this destination with current trip type
    await fetchDestinationInsights(destData, tripType)

    // Reset the selecting flag after a delay to allow all events to settle
    setTimeout(() => {
      isSelectingRef.current = false
    }, 300)
  }

  // Refetch insights when trip type changes (if destination is selected)
  useEffect(() => {
    console.log('[PremiumSearchModule] Trip type changed to:', tripType)
    console.log('[PremiumSearchModule] Selected destination:', selectedDestination)
    if (selectedDestination && selectedDestination.lat && selectedDestination.lon) {
      console.log('[PremiumSearchModule] Refetching insights for new trip type')
      // Ensure insights are visible when trip type changes
      setInsightsCollapsed(false)
      fetchDestinationInsights(selectedDestination, tripType)
    } else {
      console.log('[PremiumSearchModule] No destination selected, skipping refetch')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripType]) // Only refetch when tripType changes

  const handleDestinationFocus = () => {
    console.log('[PremiumSearchModule] Input focused, suggestions:', suggestions.length)

    // Don't show suggestions if a destination is already selected
    // This prevents the modal from reopening after selection
    if (selectedDestination) {
      console.log(
        '[PremiumSearchModule] Destination already selected, not showing suggestions'
      )
      setDestinationInputFocused(true)
      return
    }

    setDestinationInputFocused(true)

    // If there's text and suggestions exist, show them immediately
    if (destination.length >= 1) {
      if (suggestions.length > 0) {
        // Show existing suggestions immediately
        setShowSuggestions(true)
      } else if (destination.length >= 1 && !selectedDestination) {
        // If text exists but no suggestions yet, trigger a search
        // This helps when user focuses back on input with text
        // But only if no destination is selected
        handleDestinationChange(destination)
      }
    }
  }

  const handleDestinationBlur = e => {
    // Don't close if we're in the middle of selecting
    if (isSelectingRef.current) {
      console.log('[PremiumSearchModule] Blur ignored - selecting in progress')
      return
    }

    // Dismiss keyboard on blur (mobile only)
    if (Platform.OS !== 'web') {
      Keyboard.dismiss()
    }

    // On web, use a longer delay to allow mousedown to fire first
    const delay = Platform.OS === 'web' ? 300 : 200

    setTimeout(() => {
      // Only close if suggestions are still open (click should have closed them)
      if (showSuggestions && !isSelectingRef.current) {
        setDestinationInputFocused(false)
        setShowSuggestions(false)
      }
    }, delay)
  }

  const handleSearch = () => {
    console.log('[PremiumSearchModule] handleSearch called', {
      selectedDestination: !!selectedDestination,
      destination: destination,
      activitySuggestionsCount: activitySuggestions.length,
      isLoadingActivities,
      insightsCollapsed,
    })

    // Dismiss keyboard before searching
    if (Platform.OS !== 'web') {
      Keyboard.dismiss()
    }

    // Blur all inputs
    if (destinationInputRef.current) {
      destinationInputRef.current.blur()
    }

    // Close any open suggestions
    setShowSuggestions(false)
    setDestinationInputFocused(false)

    // If destination is selected, show/expand activities inline
    if (selectedDestination) {
      console.log('[PremiumSearchModule] Destination selected, expanding insights...', {
        destination: selectedDestination.city_name || selectedDestination.name,
        lat: selectedDestination.lat,
        lon: selectedDestination.lon,
      })

      // Always expand insights when button is clicked
      setInsightsCollapsed(false)

      // If no activities are loaded yet, fetch them (even if currently loading, restart the fetch)
      if (activitySuggestions.length === 0) {
        console.log('[PremiumSearchModule] No activities loaded, fetching now...', {
          isLoading: isLoadingActivities,
          willFetch: true,
        })
        fetchDestinationInsights(selectedDestination, tripType)
      } else {
        console.log(
          '[PremiumSearchModule] Activities already loaded:',
          activitySuggestions.length
        )
      }

      // Scroll to insights section (web only)
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        // Use multiple attempts to find the element (React might not have rendered it yet)
        let attempts = 0
        const maxAttempts = 10
        const findAndScroll = () => {
          attempts++
          // Try ref first, then querySelector as fallback
          const element =
            insightsRef.current ||
            document.querySelector('[data-insights-section]') ||
            document.querySelector('[data-testid="insights-section"]')

          if (element) {
            console.log('[PremiumSearchModule] Found insights section, scrolling...', {
              element: !!element,
            })
            // Try scrollIntoView first (works on DOM elements)
            if (element.scrollIntoView && typeof element.scrollIntoView === 'function') {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' })
            } else if (element.offsetTop !== undefined) {
              // Fallback: use window.scrollTo
              window.scrollTo({ top: element.offsetTop - 100, behavior: 'smooth' })
            } else {
              console.log(
                '[PremiumSearchModule] Element found but no scroll method available'
              )
            }
          } else if (attempts < maxAttempts) {
            console.log(
              `[PremiumSearchModule] Insights section not found, retrying (${attempts}/${maxAttempts})...`
            )
            setTimeout(findAndScroll, 100)
          } else {
            console.warn(
              '[PremiumSearchModule] Insights section element not found after',
              maxAttempts,
              'attempts'
            )
            // Last resort: just scroll down a bit
            window.scrollBy({ top: 300, behavior: 'smooth' })
          }
        }
        setTimeout(findAndScroll, 300) // Give React more time to render
      }

      // On mobile, scroll to insights after a short delay
      if (Platform.OS !== 'web' && insightsRef.current) {
        setTimeout(() => {
          console.log('[PremiumSearchModule] Scrolling to insights (mobile)')
          insightsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
        }, 200)
      }
    } else if (destination.trim()) {
      // If destination text is entered but not selected, focus the input to show suggestions
      if (destinationInputRef.current) {
        destinationInputRef.current.focus()
        setDestinationInputFocused(true)
      }
    } else {
      // No destination - focus the input to prompt user to search
      if (destinationInputRef.current) {
        destinationInputRef.current.focus()
        setDestinationInputFocused(true)
      }
    }
  }

  const adjustGuests = delta => {
    setGuests(Math.max(1, Math.min(20, guests + delta)))
  }

  const renderSuggestions = () => {
    // Don't show suggestions if a destination is already selected
    // This prevents the modal from reopening after selection
    if (selectedDestination) {
      return null
    }

    // Show suggestions dropdown if:
    // 1. showSuggestions is true AND
    // 2. (we have suggestions OR we're loading OR there's text in the input)
    // This ensures the dropdown appears immediately when user starts typing
    if (!showSuggestions) {
      return null
    }

    // Don't show empty dropdown if no text, no suggestions, and not loading
    if (suggestions.length === 0 && !isLoadingSuggestions && !destination.trim()) {
      return null
    }

    const suggestionsContent = (
      <DestinationSuggestions
        suggestions={suggestions}
        onSelect={selected => {
          // Prevent duplicate calls
          if (isSelectingRef.current) {
            console.log(
              '[PremiumSearchModule] Selection already in progress, ignoring duplicate call'
            )
            return
          }

          console.log('[PremiumSearchModule] onSelect callback fired with:', selected)
          // Mark that we're selecting to prevent blur from interfering
          isSelectingRef.current = true

          // Force close immediately
          setShowSuggestions(false)
          setSuggestions([])
          setDestinationInputFocused(false)

          // Then handle the selection
          handleDestinationSelect(selected).catch(error => {
            console.error(
              '[PremiumSearchModule] Error in handleDestinationSelect:',
              error
            )
            // Reset flag on error too
            isSelectingRef.current = false
          })
        }}
        isLoading={isLoadingSuggestions}
      />
    )

    // On mobile, use Modal to prevent blocking
    if (isMobile || Platform.OS !== 'web') {
      // Don't show modal if destination is selected
      const shouldShow =
        !selectedDestination &&
        showSuggestions &&
        (suggestions.length > 0 || isLoadingSuggestions || destination.trim().length > 0)

      return (
        <Modal
          visible={shouldShow}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            // Dismiss keyboard when modal closes
            if (Platform.OS !== 'web') {
              Keyboard.dismiss()
            }
            if (destinationInputRef.current) {
              destinationInputRef.current.blur()
            }
            setShowSuggestions(false)
            setSuggestions([])
            setDestinationInputFocused(false)
          }}
        >
          <TouchableWithoutFeedback
            onPress={() => {
              // Dismiss keyboard when tapping outside
              if (Platform.OS !== 'web') {
                Keyboard.dismiss()
              }
              if (destinationInputRef.current) {
                destinationInputRef.current.blur()
              }
              setShowSuggestions(false)
              setSuggestions([])
              setDestinationInputFocused(false)
            }}
          >
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback onPress={e => e.stopPropagation()}>
                <View style={styles.modalContent}>{suggestionsContent}</View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )
    }

    // On web/desktop, use absolute positioning with smart z-index
    return (
      <View
        style={styles.suggestionsWrapper}
        data-suggestions-container
        {...(Platform.OS === 'web'
          ? {
              onMouseDown: e => {
                // Prevent clicks on container from blurring input
                e.stopPropagation()
              },
            }
          : {})}
      >
        {suggestionsContent}
      </View>
    )
  }

  // Render content function - used for both web and mobile
  const renderContent = () => (
    <View style={styles.scrollContent}>
      {/* Destination Input */}
      <View style={styles.inputGroup}>
        <View
          style={[
            styles.inputContainer,
            destinationInputFocused && styles.inputContainerFocused,
          ]}
          data-destination-input
        >
          <Ionicons
            name="location-outline"
            size={20}
            color={colors.primary}
            style={styles.icon}
          />
          <TextInput
            ref={destinationInputRef}
            style={styles.input}
            placeholder="Where do you want to go?"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={destination}
            onChangeText={handleDestinationChange}
            onFocus={handleDestinationFocus}
            onBlur={handleDestinationBlur}
            autoComplete="off"
            autoCorrect={false}
            autoCapitalize="words"
            keyboardType="default"
            editable={true}
            testID="destination-input"
            returnKeyType="search"
            onSubmitEditing={() => {
              // Dismiss keyboard when user presses search/enter
              if (Platform.OS !== 'web') {
                Keyboard.dismiss()
              }
              if (destinationInputRef.current) {
                destinationInputRef.current.blur()
              }
            }}
            blurOnSubmit={true}
            {...(Platform.OS === 'web'
              ? {
                  onMouseDown: e => {
                    // Don't blur if clicking inside input
                    e.stopPropagation()
                  },
                }
              : {})}
          />
        </View>

        {/* Smart Suggestions - Modal on mobile, absolute on web */}
        {renderSuggestions()}
      </View>

      {/* Date Range - Small Selectors */}
      <View style={[styles.row, isMobile && styles.rowMobile]}>
        <View style={[styles.inputGroup, styles.halfWidth]}>
          <View style={styles.inputContainer}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color={colors.primary}
              style={styles.icon}
            />
            <Calendar
              value={startDate}
              onChange={date => {
                setStartDate(date)
              }}
              mode="single"
              minDate={new Date().toISOString().split('T')[0]}
              showHeader={false}
              showTodayButton={false}
              compact={true}
              placeholder="Start date"
            />
          </View>
        </View>
        <View style={[styles.inputGroup, styles.halfWidth]}>
          <View style={styles.inputContainer}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color={colors.primary}
              style={styles.icon}
            />
            <Calendar
              value={endDate}
              onChange={date => {
                setEndDate(date)
              }}
              mode="single"
              minDate={startDate || new Date().toISOString().split('T')[0]}
              showHeader={false}
              showTodayButton={false}
              compact={true}
              placeholder="End date"
            />
          </View>
        </View>
      </View>

      {/* Guests Selector */}
      <View style={styles.inputGroup}>
        <View style={styles.inputContainer}>
          <Ionicons
            name="people-outline"
            size={20}
            color={colors.primary}
            style={styles.icon}
          />
          <View style={styles.guestsSelector}>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() => adjustGuests(-1)}
              disabled={guests <= 1}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name="remove"
                size={18}
                color={guests <= 1 ? '#CCC' : colors.primary}
              />
            </TouchableOpacity>
            <SafeText style={styles.guestCount}>
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </SafeText>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() => adjustGuests(1)}
              disabled={guests >= 20}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name="add"
                size={18}
                color={guests >= 20 ? '#CCC' : colors.primary}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Trip Type Selector */}
      <View style={styles.inputGroup}>
        <View style={styles.inputContainer}>
          <Ionicons
            name="flag-outline"
            size={20}
            color={colors.primary}
            style={styles.icon}
          />
          <View style={styles.tripTypeSelector}>
            {tripTypes.map(typeConfig => {
              const isActive = tripType === typeConfig.id
              const anim = tripTypeAnimations[typeConfig.id]

              return (
                <Animated.View
                  key={typeConfig.id}
                  style={{ transform: [{ scale: anim }] }}
                >
                  <TouchableOpacity
                    style={[
                      styles.tripTypeButton,
                      isActive && styles.tripTypeButtonActive,
                    ]}
                    onPress={() => {
                      console.log(
                        '[PremiumSearchModule] Trip type button clicked:',
                        typeConfig.id
                      )

                      // Animate button press
                      Animated.sequence([
                        Animated.timing(anim, {
                          toValue: 0.95,
                          duration: 100,
                          useNativeDriver: Platform.OS !== 'web',
                        }),
                        Animated.timing(anim, {
                          toValue: 1,
                          duration: 100,
                          useNativeDriver: Platform.OS !== 'web',
                        }),
                      ]).start()

                      setTripType(typeConfig.id)
                    }}
                    {...(Platform.OS === 'web'
                      ? { 'data-button': 'true', className: 'clickable' }
                      : {})}
                  >
                    {isActive && (
                      <LinearGradient
                        colors={[colors.primary, colors.primaryLight]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    <View style={styles.tripTypeButtonContent}>
                      <Ionicons
                        name={isActive ? typeConfig.activeIcon : typeConfig.icon}
                        size={18}
                        color={isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.7)'}
                        style={styles.tripTypeIcon}
                      />
                      <SafeText
                        style={[
                          styles.tripTypeText,
                          isActive && styles.tripTypeTextActive,
                        ]}
                      >
                        {typeConfig.label}
                      </SafeText>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              )
            })}
          </View>
        </View>
      </View>

      {/* Destination Insights - Show when destination is selected */}
      {selectedDestination && (
        <View
          ref={insightsRef}
          data-insights-section
          style={[
            {
              marginTop: spacing.xl, // More space to make it visible
              minHeight: 300, // Larger minimum height
              width: '100%',
              padding: spacing.md,
            },
            glassmorphismStyle(theme, 0.1),
          ]}
        >
          <DestinationInsights
            activities={activitySuggestions}
            activitySuggestions={activitySuggestions}
            bestTimeToVisit={bestTimeToVisit}
            isLoading={isLoadingActivities}
            collapsed={insightsCollapsed}
            onToggleCollapse={() => {
              console.log(
                '[PremiumSearchModule] Toggling collapse, current state:',
                insightsCollapsed
              )
              setInsightsCollapsed(!insightsCollapsed)
            }}
            tripType={tripType}
          />
        </View>
      )}

      {/* Search Button */}
      <TouchableOpacity
        style={[
          styles.searchButton,
          !selectedDestination && !destination.trim() && styles.searchButtonDisabled,
        ]}
        onPress={handleSearch}
        activeOpacity={0.9}
        disabled={false} // Always enabled, but behavior changes based on state
        {...(Platform.OS === 'web'
          ? { 'data-button': 'true', className: 'clickable' }
          : {})}
      >
        <LinearGradient
          colors={
            selectedDestination
              ? [colors.primary, colors.primaryLight]
              : [colors.primary + '80', colors.primaryLight + '80'] // Slightly transparent when no destination
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.searchButtonGradient}
        >
          <SafeText style={styles.searchButtonText}>
            {selectedDestination
              ? 'Explore Activities'
              : destination.trim()
                ? 'Select from Suggestions'
                : 'Search Activities'}
          </SafeText>
          <Ionicons
            name={
              selectedDestination
                ? 'map-outline'
                : destination.trim()
                  ? 'arrow-down-outline'
                  : 'search-outline'
            }
            size={20}
            color="#FFFFFF"
          />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  )

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Debug indicator - remove after fixing */}
        {Platform.OS === 'web' ? (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
          >
            {renderContent()}
          </ScrollView>
        ) : (
          // On mobile, render directly without ScrollView to avoid layout issues
          renderContent()
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: Platform.OS === 'web' ? spacing.lg : 0, // No side padding on mobile
    marginTop: Platform.OS === 'web' ? -60 : spacing.xl, // Overlap on web, spacing on mobile
    marginBottom: spacing.xxxl,
    zIndex: 10,
  },
  card: {
    width: '100%',
    maxWidth: 900,
    backgroundColor: '#1A1A1A',
    borderRadius: 24,
    ...shadows.lg,
    borderWidth: 2, // Increased for better visibility
    borderColor: 'rgba(255, 255, 255, 0.2)', // Brighter border
    maxHeight: Platform.OS === 'web' ? '85vh' : undefined, // Remove maxHeight on mobile
    overflow: Platform.OS === 'web' ? 'hidden' : 'visible', // Allow overflow on mobile
    ...(Platform.OS !== 'web'
      ? {
          // Better visibility on mobile
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8, // Android shadow
        }
      : {}),
  },
  scrollView: {
    flex: 1,
    minHeight: 400, // Ensure minimum height on mobile
  },
  scrollContent: {
    padding: Platform.OS === 'web' ? spacing.xl : spacing.lg, // Less padding on mobile
    flexGrow: 1, // Ensure content can grow
    ...(Platform.OS !== 'web'
      ? {
          // On mobile, ensure content is visible
          minHeight: 500,
          width: '100%',
        }
      : {}),
  },
  inputGroup: {
    marginBottom: spacing.lg,
    position: 'relative',
    zIndex: 1,
    // Add extra bottom margin when suggestions are visible to prevent overlap
    ...(Platform.OS === 'web'
      ? {
          marginBottom: spacing.xl, // Extra space for suggestions dropdown
        }
      : {}),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A0A0A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)', // Brighter border for visibility
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 56,
    transition: 'all 0.2s ease',
  },
  inputContainerFocused: {
    borderColor: colors.primary,
    backgroundColor: '#1A1A1A',
    ...(Platform.OS === 'web' ? { boxShadow: '0 0 0 3px rgba(26, 184, 122, 0.2)' } : {}),
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
    minHeight: 20, // Ensure input has minimum height
    paddingVertical: Platform.OS === 'web' ? 0 : 4, // Add padding on mobile for better touch target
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
  guestsSelector: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
  },
  guestButton: {
    padding: spacing.xs,
    borderRadius: 8,
  },
  guestCount: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  tripTypeSelector: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  tripTypeButton: {
    paddingHorizontal: spacing.md + 4,
    paddingVertical: spacing.sm + 2,
    borderRadius: 20,
    backgroundColor: '#0A0A0A',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    position: 'relative',
    minWidth: 100,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }
      : {}),
  },
  tripTypeButtonActive: {
    borderColor: colors.primary,
    ...shadows.sm,
    shadowColor: colors.primary,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: `0 4px 12px rgba(26, 184, 122, 0.3)`,
        }
      : {}),
  },
  tripTypeButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    zIndex: 1,
  },
  tripTypeIcon: {
    marginRight: -2,
  },
  tripTypeText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '600',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
    letterSpacing: 0.2,
  },
  tripTypeTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  searchButton: {
    borderRadius: 28,
    marginTop: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  searchButtonDisabled: {
    opacity: 0.7,
  },
  searchButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  searchButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: Platform.OS === 'web' ? 'Inter, -apple-system, sans-serif' : undefined,
  },
  // Suggestions positioning - smart and flexible
  suggestionsWrapper: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    zIndex: 10000, // Very high to appear above everything
    ...(Platform.OS !== 'web'
      ? {
          // On mobile, ensure suggestions don't block other content when closed
          pointerEvents: 'auto', // Only active when visible
        }
      : {}),
    maxHeight: 240, // Allow more height but keep scrollable
    ...(Platform.OS === 'web'
      ? {
          position: 'absolute',
          maxHeight: '240px', // Fixed max height with scroll
          maxWidth: '100%',
          // Allow scrolling instead of hiding overflow
          overflow: 'visible', // Changed to visible so scroll works
        }
      : {}),
  },
  // Modal styles for mobile
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'flex-start',
    paddingTop: 180, // Position below the input
    paddingHorizontal: spacing.lg,
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.md,
    ...shadows.lg,
    maxHeight: 300,
  },
})
