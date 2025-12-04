import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

import { typography, colors, spacing } from '../utils/typography'

import Calendar from './Calendar'


/**
 * Enhanced Date Picker Component
 * Uses Calendar component for better UX on both web and native
 */
export default function DatePicker({
  label,
  value,
  onChange,
  placeholder,
  style,
  minDate,
  maxDate,
  mode = 'single',
}) {
  const formatDate = dateString => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Calendar
        value={value}
        onChange={onChange}
        mode={mode}
        minDate={minDate}
        maxDate={maxDate}
        showHeader={true}
        showTodayButton={true}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    ...typography.label,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
})
