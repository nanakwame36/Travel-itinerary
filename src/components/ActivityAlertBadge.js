/**
 * Activity Alert Badge
 * Small badge to show on ActivityCard when signal exists
 */

import React from 'react'
import { View, StyleSheet } from 'react-native'

import { colors, spacing, borderRadius } from '../utils/typography'

import SafeText from './SafeText'

const TYPE_ICONS = {
  weather: '🌧',
  closure: '❌',
  flight_delay: '✈️',
  pacing: '😓',
  gps: '📍',
  food: '🍽',
  group: '👥',
  optimize: '✨',
}

const TYPE_COLORS = {
  weather: '#4A90E2',
  closure: '#FF6B6B',
  flight_delay: '#FFA500',
  pacing: '#FF6B6B',
  gps: '#9B59B6',
  food: '#F39C12',
  group: '#3498DB',
  optimize: colors.primary,
}

export default function ActivityAlertBadge({ signal, activityId }) {
  if (!signal || !signal.suggested_changes) {
    return null
  }

  // Check if this signal affects this specific activity
  const affectedActivities = signal.suggested_changes.affectedActivities || []
  const affectsThisActivity = affectedActivities.some(
    a =>
      a.activityId === activityId ||
      (a.activityName && activityId?.includes?.(a.activityName))
  )

  if (!affectsThisActivity && signal.type !== 'optimize') {
    return null
  }

  const icon = TYPE_ICONS[signal.type] || '⚠️'
  const backgroundColor = TYPE_COLORS[signal.type] || colors.primary
  const message = getShortMessage(signal)

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <SafeText style={styles.text}>
        {icon} {message}
      </SafeText>
    </View>
  )
}

function getShortMessage(signal) {
  const type = signal.type
  const changes = signal.suggested_changes || {}

  switch (type) {
    case 'weather':
      return changes.affectedDays?.[0]?.issue === 'rain'
        ? 'Rain Expected'
        : 'Weather Alert'
    case 'closure':
      return 'May Be Closed'
    case 'flight_delay':
      return 'Flight Delay'
    case 'pacing':
      return changes.pacingIssues?.[0]?.issue === 'long_walk' ? 'Long Walk' : 'Too Packed'
    case 'gps':
      return 'Far Distance'
    case 'food':
      return 'Meal Time'
    case 'group':
      return 'Group Alert'
    default:
      return 'Alert'
  }
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
    alignSelf: 'flex-start',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
})
