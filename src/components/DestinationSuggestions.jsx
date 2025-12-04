import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  ScrollView,
} from 'react-native'

import { spacing, borderRadius, shadows } from '../utils/typography'

import SafeText from './SafeText'


/**
 * Modular Destination Suggestions Dropdown
 * Smart positioning that doesn't block other fields
 */
export default function DestinationSuggestions({
  suggestions = [],
  onSelect,
  isLoading = false,
  style,
}) {
  // Show loading state even if no suggestions yet
  if (isLoading) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.loadingContainer}>
          <SafeText style={styles.loadingText}>Searching destinations...</SafeText>
        </View>
      </View>
    )
  }

  // Don't show if no suggestions and not loading
  if (!suggestions || suggestions.length === 0) {
    return null
  }

  const SuggestionItem = ({ item, index, isLast, onSelect }) => {
    const [isHovered, setIsHovered] = useState(false)

    // Build label safely - separate city and country to avoid comma issues
    const cityName = item.city_name ? String(item.city_name).trim() : ''
    const countryName = item.country ? String(item.country).trim() : ''
    const displayName = item.display_name ? String(item.display_name).trim() : ''
    const itemName = item.name ? String(item.name).trim() : ''

    // Use display_name if available, otherwise construct from parts
    const displayLabel = displayName || cityName || itemName || ''

    // Validate that we have at least a label to display
    if (!displayLabel && !countryName) {
      return null
    }

    return (
      <TouchableOpacity
        style={[
          styles.suggestionItem,
          isLast && styles.suggestionItemLast,
          isHovered && styles.suggestionItemHovered,
        ]}
        onPressIn={() => {
          // Use onPressIn to fire BEFORE blur event on mobile
          if (onSelect) {
            onSelect(item)
          }
        }}
        onPress={() => {
          // Fallback for onPressIn
          if (onSelect) {
            onSelect(item)
          }
        }}
        onMouseEnter={() => Platform.OS === 'web' && setIsHovered(true)}
        onMouseLeave={() => Platform.OS === 'web' && setIsHovered(false)}
        activeOpacity={0.7}
        {...(Platform.OS === 'web'
          ? {
              'data-button': 'true',
              className: 'clickable',
              onMouseDown: e => {
                // Use mousedown to fire BEFORE blur event
                e.preventDefault()
                e.stopPropagation()
                // Immediately call onSelect - no delay
                if (onSelect) {
                  onSelect(item)
                }
                // Prevent default and stop all propagation
                return false
              },
              onClick: e => {
                // Fallback click handler
                e.preventDefault()
                e.stopPropagation()
                if (onSelect) {
                  onSelect(item)
                }
                return false
              },
            }
          : {})}
      >
        <View style={styles.suggestionLeft}>
          <SafeText style={styles.flagIcon}>{item.flag || '🌍'}</SafeText>
        </View>
        <View style={styles.suggestionText}>
          {displayLabel && displayLabel.length > 0 ? (
            <SafeText style={styles.suggestionName} numberOfLines={1}>
              {displayLabel}
            </SafeText>
          ) : null}
          {countryName && countryName.length > 0 && displayLabel !== countryName ? (
            <SafeText style={styles.suggestionCountry} numberOfLines={1}>
              {countryName}
            </SafeText>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color="rgba(255, 255, 255, 0.5)" />
      </TouchableOpacity>
    )
  }

  const renderSuggestion = ({ item, index }) => (
    <SuggestionItem
      item={item}
      index={index}
      isLast={index === suggestions.length - 1}
      onSelect={onSelect}
    />
  )

  return (
    <View style={[styles.container, style]}>
      {Platform.OS === 'web' ? (
        // On web, use ScrollView for better scrolling behavior
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={true}
          nestedScrollEnabled={true}
          keyboardShouldPersistTaps="handled"
          onStartShouldSetResponder={() => false}
          onMoveShouldSetResponder={() => false}
        >
          {suggestions.map((item, index) => (
            <SuggestionItem
              key={item.id || `${item.city_name || item.name}-${index}`}
              item={item}
              index={index}
              isLast={index === suggestions.length - 1}
              onSelect={onSelect}
            />
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={suggestions}
          renderItem={renderSuggestion}
          keyExtractor={(item, index) =>
            `${item.id || item.city_name || item.name}-${index}`
          }
          keyboardShouldPersistTaps="handled"
          scrollEnabled={true}
          nestedScrollEnabled={true}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={true}
          bounces={false}
          alwaysBounceVertical={false}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A1A',
    borderRadius: borderRadius.md,
    marginTop: 4,
    ...shadows.lg,
    maxHeight: 240, // Increased slightly to show more items
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    elevation: 10,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          maxHeight: '240px', // Fixed height for web with scroll
          overflowY: 'auto', // Enable vertical scrolling
          overflowX: 'hidden',
          // Ensure scrollbar is visible
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255, 255, 255, 0.3) rgba(26, 26, 26, 1)',
        }
      : {
          overflow: 'hidden', // Keep hidden for mobile
        }),
  },
  list: {
    flexGrow: 0,
    ...(Platform.OS === 'web'
      ? {
          // On web, let the container handle maxHeight and scrolling
          maxHeight: 'none',
        }
      : {
          maxHeight: 240, // Match container maxHeight for mobile
        }),
  },
  listContent: {
    paddingBottom: 4, // Add padding at bottom so last item is fully visible
    ...(Platform.OS === 'web'
      ? {
          paddingBottom: '4px',
        }
      : {}),
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    minHeight: 56,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer',
        }
      : {}),
  },
  suggestionItemHovered: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  suggestionItemLast: {
    borderBottomWidth: 0,
  },
  suggestionLeft: {
    marginRight: spacing.sm,
    width: 32,
    alignItems: 'center',
  },
  flagIcon: {
    fontSize: 24,
  },
  suggestionText: {
    flex: 1,
    marginRight: spacing.sm,
  },
  suggestionName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  suggestionCountry: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  loadingContainer: {
    padding: spacing.md,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
})
