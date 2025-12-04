import React from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

export default function ItineraryDaySelector({ days, currentDay, onSelect }) {
  const { theme } = useTheme()

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{
        paddingVertical: spacing.sm,
        backgroundColor: theme.palette.card,
        borderBottomWidth: 1,
        borderBottomColor: theme.palette.border,
      }}
    >
      {days.map((day, idx) => {
        const active = idx === currentDay
        return (
          <TouchableOpacity
            key={idx}
            onPress={() => onSelect(idx)}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderBottomWidth: active ? 3 : 0,
              borderBottomColor: active ? theme.palette.primary : 'transparent',
            }}
          >
            <SafeText
              style={{
                ...typography.h3,
                color: active ? theme.palette.primary : theme.palette.textSecondary,
              }}
            >
              Day {idx + 1}
            </SafeText>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )
}

