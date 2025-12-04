import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native'

import { colors } from '../utils/typography'

const INTEREST_OPTIONS = [
  { id: 'culture', label: 'Culture', icon: 'library-outline' },
  { id: 'nature', label: 'Nature', icon: 'leaf-outline' },
  { id: 'food', label: 'Food', icon: 'restaurant-outline' },
  { id: 'nightlife', label: 'Nightlife', icon: 'wine-outline' },
  { id: 'shopping', label: 'Shopping', icon: 'bag-outline' },
  { id: 'adventure', label: 'Adventure', icon: 'bicycle-outline' },
  { id: 'relaxation', label: 'Relaxation', icon: 'leaf-outline' },
  { id: 'family', label: 'Family', icon: 'people-outline' },
]

export default function InterestSelector({ selected = [], onChange, style }) {
  const [selectedInterests, setSelectedInterests] = useState(selected)

  const toggleInterest = interestId => {
    const newSelection = selectedInterests.includes(interestId)
      ? selectedInterests.filter(id => id !== interestId)
      : [...selectedInterests, interestId]

    setSelectedInterests(newSelection)
    onChange(newSelection)
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>Interests (Select all that apply)</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {INTEREST_OPTIONS.map(interest => {
          const isSelected = selectedInterests.includes(interest.id)
          return (
            <TouchableOpacity
              key={interest.id}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => toggleInterest(interest.id)}
              {...(Platform.OS === 'web'
                ? { 'data-button': 'true', className: 'clickable' }
                : {})}
            >
              <Ionicons
                name={interest.icon}
                size={18}
                color={isSelected ? '#fff' : '#666'}
                style={styles.icon}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {interest.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>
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
    color: '#333',
    marginBottom: 12,
  },
  scrollView: {
    flexGrow: 0,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    borderWidth: 2,
    borderColor: '#EDEDED',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  chipText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  icon: {
    marginRight: 4,
  },
})
