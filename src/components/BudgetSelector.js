import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native'

import { colors, spacing } from '../utils/typography'

import SafeText from './SafeText'


const BUDGET_OPTIONS = [
  { id: 'low', label: 'Budget', icon: 'wallet-outline', color: '#50C878' },
  { id: 'medium', label: 'Moderate', icon: 'card-outline', color: '#4A90E2' },
  { id: 'high', label: 'Luxury', icon: 'diamond-outline', color: '#FF6B6B' },
]

export default function BudgetSelector({ selected = 'medium', onChange, style }) {
  return (
    <View style={[styles.container, style]}>
      <SafeText style={styles.label}>Budget</SafeText>
      <View style={styles.options}>
        {BUDGET_OPTIONS.map((option, index) => {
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
                color={isSelected ? option.color : '#999'}
              />
              <SafeText
                style={[styles.optionText, isSelected && styles.optionTextSelected]}
              >
                {option.label}
              </SafeText>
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
  optionText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#333',
    fontWeight: '600',
  },
})
