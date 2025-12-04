import { Ionicons } from '@expo/vector-icons'
import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  View,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Animated,
  Platform,
  Keyboard,
} from 'react-native'

import { unifiedSearch } from '../api/aggregation'
import { getQuickSuggestions } from '../api/destinations'

const DEBOUNCE_DELAY = 300
const MAX_SUGGESTIONS = 10

export default function SearchBar({
  onSelectDestination,
  placeholder = 'Where do you want to go?',
  style,
}) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [activitySuggestions, setActivitySuggestions] = useState([])
  const [bestTimeToVisit, setBestTimeToVisit] = useState(null)
  const [isLoadingActivities, setIsLoadingActivities] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(-10)).current
  const debounceTimer = useRef(null)

  // Animate dropdown
  useEffect(() => {
    if (showSuggestions && suggestions.length > 0) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -10,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start()
    }
  }, [showSuggestions, suggestions.length])

  // Debounced search
  useEffect(() => {
    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    if (query.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      setIsLoading(false)
      return
    }

    // Set loading state immediately for instant feedback
    setIsLoading(true)

    // Debounce the actual API call
    debounceTimer.current = setTimeout(() => {
      performSearch(query)
    }, DEBOUNCE_DELAY)

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
      }
    }
  }, [query])

  const performSearch = async searchQuery => {
    try {
      // Use unified search endpoint with weather and currency data
      const response = await unifiedSearch(searchQuery, {
        includeWeather: true,
        includeCurrency: true,
        includePOIs: false, // Don't need POIs for search suggestions
      })

      // Extract results from unified response
      const results = response.results || response || []
      setSuggestions(results.slice(0, MAX_SUGGESTIONS))
      setShowSuggestions(true)
    } catch (error) {
      console.error('Search error:', error)
      setSuggestions([])
      setShowSuggestions(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelect = useCallback(
    destination => {
      setQuery(destination.city_name || destination.name || '')
      setShowSuggestions(false)
      setIsFocused(false)
      Keyboard.dismiss()

      // When user picks a destination, fetch quick suggestions (activities + best time)
      if (destination.lat && destination.lon) {
        setIsLoadingActivities(true)
        getQuickSuggestions(
          destination.city_name || destination.name || '',
          destination.lat,
          destination.lon
        )
          .then(data => {
            setActivitySuggestions(data.topActivities || [])
            setBestTimeToVisit(data.bestTimeToVisit || null)
          })
          .catch(error => {
            console.error('Quick suggestions error:', error)
            setActivitySuggestions([])
            setBestTimeToVisit(null)
          })
          .finally(() => {
            setIsLoadingActivities(false)
          })
      } else {
        setActivitySuggestions([])
        setBestTimeToVisit(null)
      }

      if (onSelectDestination) {
        onSelectDestination({
          city_name: destination.city_name || destination.name,
          name: destination.city_name || destination.name,
          country: destination.country,
          country_code: destination.country_code,
          flag: destination.flag,
          lat: destination.lat,
          lon: destination.lon,
          state: destination.state,
          display_name:
            destination.display_name ||
            `${destination.city_name || destination.name}${destination.country ? `, ${destination.country}` : ''}`,
        })
      }
    },
    [onSelectDestination]
  )

  const handleFocus = () => {
    setIsFocused(true)
    if (query.length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true)
    }
  }

  const handleBlur = () => {
    // Delay hiding suggestions to allow for selection
    setTimeout(() => {
      setIsFocused(false)
    }, 200)
  }

  const handleClear = () => {
    setQuery('')
    setSuggestions([])
    setShowSuggestions(false)
    setIsFocused(false)
  }

  const renderSuggestion = ({ item, index }) => (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <TouchableOpacity
        style={[
          styles.suggestionItem,
          index === suggestions.length - 1 && styles.suggestionItemLast,
        ]}
        onPress={() => handleSelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.suggestionLeft}>
          <Text style={styles.flagIcon}>{item.flag || '🌍'}</Text>
        </View>
        <View style={styles.suggestionText}>
          <Text style={styles.suggestionName} numberOfLines={1}>
            {item.city_name || item.name}
          </Text>
          {item.country && (
            <Text style={styles.suggestionCountry} numberOfLines={1}>
              {item.country}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#ccc" />
      </TouchableOpacity>
    </Animated.View>
  )

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.searchContainer, isFocused && styles.searchContainerFocused]}>
        <Ionicons
          name="search"
          size={22}
          color={isFocused ? '#4A90E2' : '#666'}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#999"
          value={query}
          onChangeText={setQuery}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
        {isLoading && query.length >= 2 && (
          <ActivityIndicator size="small" color="#4A90E2" style={styles.loader} />
        )}
      </View>

      {showSuggestions && suggestions.length > 0 && (
        <Animated.View
          style={[
            styles.suggestionsContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <FlatList
            data={suggestions}
            renderItem={renderSuggestion}
            keyExtractor={(item, index) =>
              `${item.id || item.city_name || item.name}-${index}`
            }
            keyboardShouldPersistTaps="handled"
            style={styles.suggestionsList}
            scrollEnabled={suggestions.length > 3}
            nestedScrollEnabled={true}
          />
        </Animated.View>
      )}

      {/* Destination-based predicted activities and tips */}
      {!showSuggestions &&
        (activitySuggestions.length > 0 || isLoadingActivities || bestTimeToVisit) && (
          <View style={styles.insightsContainer}>
            {isLoadingActivities && (
              <View style={styles.insightsHeaderRow}>
                <ActivityIndicator size="small" color="#4A90E2" />
                <Text style={styles.insightsTitle}>
                  Finding ideas for this destination...
                </Text>
              </View>
            )}

            {!isLoadingActivities && (
              <>
                {bestTimeToVisit && (
                  <View style={styles.insightsSection}>
                    <Text style={styles.insightsLabel}>Best time to visit</Text>
                    <Text style={styles.insightsValue}>
                      {bestTimeToVisit.months || bestTimeToVisit.season}
                    </Text>
                    {bestTimeToVisit.reason ? (
                      <Text style={styles.insightsSubtext}>{bestTimeToVisit.reason}</Text>
                    ) : null}
                  </View>
                )}

                {activitySuggestions.length > 0 && (
                  <View style={styles.insightsSection}>
                    <Text style={styles.insightsLabel}>Suggested activities</Text>
                    {activitySuggestions.slice(0, 4).map((activity, index) => (
                      <View key={`${activity.name}-${index}`} style={styles.activityRow}>
                        <View style={styles.activityBullet} />
                        <View style={styles.activityTextContainer}>
                          <Text style={styles.activityName}>{activity.name}</Text>
                          {activity.category ? (
                            <Text style={styles.activityCategory}>
                              {activity.category}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </>
            )}
          </View>
        )}

      {showSuggestions && suggestions.length === 0 && query.length >= 2 && !isLoading && (
        <Animated.View
          style={[
            styles.suggestionsContainer,
            styles.emptyContainer,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <Text style={styles.emptyText}>No destinations found</Text>
          <Text style={styles.emptySubtext}>Try a different search term</Text>
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 1000,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 14 : 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  searchContainerFocused: {
    borderColor: '#4A90E2',
    elevation: 4,
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  searchIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    padding: 0, // Remove default padding
  },
  clearButton: {
    marginLeft: 8,
    padding: 4,
  },
  loader: {
    marginLeft: 8,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginTop: 8,
    maxHeight: 300,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    overflow: 'hidden',
  },
  suggestionsList: {
    maxHeight: 300,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  suggestionItemLast: {
    borderBottomWidth: 0,
  },
  suggestionLeft: {
    marginRight: 12,
    width: 32,
    alignItems: 'center',
  },
  flagIcon: {
    fontSize: 24,
  },
  suggestionText: {
    flex: 1,
    marginRight: 8,
  },
  suggestionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  suggestionCountry: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  insightsContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 1,
    borderColor: '#ECECEC',
  },
  insightsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  insightsTitle: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
  insightsSection: {
    marginTop: 4,
  },
  insightsLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  insightsValue: {
    fontSize: 13,
    color: '#444',
  },
  insightsSubtext: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  activityBullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4A90E2',
    marginTop: 7,
    marginRight: 8,
  },
  activityTextContainer: {
    flex: 1,
  },
  activityName: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  activityCategory: {
    fontSize: 12,
    color: '#777',
  },
})
