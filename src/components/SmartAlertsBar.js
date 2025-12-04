/**
 * Smart Alerts Bar
 * Displays count of active signals and opens AlertsModal
 */

import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View, TouchableOpacity, StyleSheet } from 'react-native'

import { useAdaptiveSignals } from '../hooks/useAdaptiveSignals'
import useTheme from '../hooks/useTheme'
import { spacing, borderRadius } from '../utils/typography'

import SafeText from './SafeText'

export default function SmartAlertsBar({ tripId, onPress }) {
  const { theme } = useTheme()
  const { signals, activeCount, loading } = useAdaptiveSignals(tripId)

  const handlePress = () => {
    console.log('[SmartAlertsBar] Button pressed, calling onPress', {
      tripId,
      activeCount,
      totalSignals: signals?.length || 0,
      signals: signals,
    })
    if (onPress) {
      onPress()
    } else {
      console.warn('[SmartAlertsBar] onPress is not provided')
    }
  }

  // Log for debugging
  React.useEffect(() => {
    console.log('[SmartAlertsBar] State update:', {
      tripId,
      loading,
      activeCount,
      totalSignals: signals?.length || 0,
      signalStatuses: signals?.map(s => ({ id: s.id, status: s.status, type: s.type })) || [],
    })
  }, [tripId, loading, activeCount, signals])

  if (loading) {
    return null
  }

  // Show bar even if activeCount is 0, but with different text
  if (activeCount === 0) {
    return (
      <TouchableOpacity 
        style={[
          styles.container,
          {
            backgroundColor: theme.palette.primary,
            borderRadius: 12,
            padding: 12,
          }
        ]} 
        onPress={handlePress} 
        activeOpacity={0.7}
      >
        <View style={styles.content}>
          <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
          <SafeText style={styles.text}>No active alerts - Click to check</SafeText>
          <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity 
      style={[
        styles.container,
        {
          backgroundColor: theme.palette.primary,
          borderRadius: 12,
          padding: 12,
        }
      ]} 
      onPress={handlePress} 
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <Ionicons name="notifications" size={20} color="#FFFFFF" />
        <SafeText style={styles.text}>Smart Trip Alerts ({activeCount})</SafeText>
        <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    gap: spacing.sm,
  },
  text: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
})
