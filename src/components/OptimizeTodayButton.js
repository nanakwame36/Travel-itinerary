/**
 * Optimize Today Button
 * Large button to trigger full optimization
 */

import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native'


import { optimizeDay } from '../api/adaptive'
import { colors, spacing, borderRadius, shadows } from '../utils/typography'

import SafeEmoji from './SafeEmoji'
import SafeText from './SafeText'

export default function OptimizeTodayButton({ tripId, onOptimizeComplete }) {
  const [loading, setLoading] = useState(false)

  const handleOptimize = async () => {
    if (!tripId || loading) {
      console.log('[OptimizeTodayButton] Skipping - no tripId or already loading', {
        tripId,
        loading,
      })
      return
    }

    try {
      console.log('[OptimizeTodayButton] Starting optimization for trip:', tripId)
      setLoading(true)
      const result = await optimizeDay(tripId)
      console.log('[OptimizeTodayButton] Optimization result:', result)

      if (onOptimizeComplete) {
        onOptimizeComplete(result)
      } else {
        console.warn('[OptimizeTodayButton] No onOptimizeComplete callback provided')
      }
    } catch (error) {
      console.error('[OptimizeTodayButton] Error optimizing trip:', error)
      // Show error to user
      Alert.alert(
        'Optimization Error',
        error.message || 'Failed to optimize itinerary. Please try again.',
        [{ text: 'OK' }]
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <TouchableOpacity
      style={[styles.container, loading && styles.containerDisabled]}
      onPress={handleOptimize}
      disabled={loading}
      activeOpacity={0.8}
      {...(Platform.OS === 'web'
        ? {
            'data-button': 'true',
            className: 'clickable',
            onClick: e => {
              e.preventDefault()
              e.stopPropagation()
              if (!loading) {
                handleOptimize()
              }
            },
          }
        : {})}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Ionicons name="sparkles" size={24} color="#FFFFFF" />
        )}
        <SafeText style={styles.text}>
          {loading ? (
            'Optimizing...'
          ) : (
            <>
              <SafeEmoji emoji="✨" /> Optimize Today
            </>
          )}
        </SafeText>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    marginHorizontal: spacing.md,
    marginVertical: spacing.md,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  containerDisabled: {
    opacity: 0.6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
})
