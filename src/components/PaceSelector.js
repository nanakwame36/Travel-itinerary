import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native'

import { colors, spacing } from '../utils/typography'

import SafeText from './SafeText'


const PACE_OPTIONS = [
  {
    id: 'slow',
    label: 'Relaxed',
    icon: 'walk-outline',
    description: '2-3 activities/day',
  },
  {
    id: 'moderate',
    label: 'Moderate',
    icon: 'bicycle-outline',
    description: '4-5 activities/day',
  },
  {
    id: 'fast',
    label: 'Packed',
    icon: 'flash-outline',
    description: '6+ activities/day',
  },
]

export default function PaceSelector({ selected = 'moderate', onChange, style }) {
  return (
    <View style={[styles.container, style]}>
      <SafeText style={styles.label}>Trip Pace</SafeText>
      <View style={styles.options}>
        {PACE_OPTIONS.map((option, index) => {
          const isSelected = selected === option.id
          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.option,
                isSelected && styles.optionSelected,
                index > 0 && { marginLeft: spacing.sm },
              ]}
              onPress={() => onChange(option.id)}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name={option.icon}
                size={24}
                color={isSelected ? '#4A90E2' : '#999'}
              />
              <SafeText
                style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}
              >
                {option.label}
              </SafeText>
              <SafeText style={styles.optionDescription}>{option.description}</SafeText>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  options: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  option: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EDEDED',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  optionSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  optionLabel: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  optionLabelSelected: {
    color: '#333',
    fontWeight: '600',
  },
  optionDescription: {
    marginTop: 4,
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
  },
})
