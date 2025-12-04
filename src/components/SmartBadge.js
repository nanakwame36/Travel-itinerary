import React from 'react'
import { View } from 'react-native'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'

export default function SmartBadge({ type }) {
  const { theme } = useTheme()

  const iconMap = {
    weather: '🌧',
    closure: '❌',
    pacing: '😓',
    gps: '📍',
    food: '🍽',
    delay: '✈️',
    optimize: '✨',
  }

  return (
    <View
      style={{
        backgroundColor: theme.palette.card,
        borderWidth: 1,
        borderColor: theme.palette.border,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        marginLeft: 6,
      }}
    >
      <SafeText style={{ color: theme.palette.text }}>{iconMap[type] || '⚠️'}</SafeText>
    </View>
  )
}

