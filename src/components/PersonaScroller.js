import React from 'react'
import { View, ScrollView, TouchableOpacity, Image } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

import SafeText from './SafeText'
import useTheme from '../hooks/useTheme'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

const personas = [
  { id: 1, title: 'Soft Life Luxury', icon: 'diamond-outline' },
  { id: 2, title: 'Creative Explorer', icon: 'compass-outline' },
  { id: 3, title: 'Budget Foodie', icon: 'restaurant-outline' },
  { id: 4, title: 'Adventure & Nature', icon: 'trail-sign-outline' },
]

export default function PersonaScroller() {
  const { theme } = useTheme()

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {personas.map(p => (
        <TouchableOpacity
          key={p.id}
          style={{
            backgroundColor: theme.palette.card,
            padding: spacing.md,
            borderRadius: 18,
            marginRight: spacing.md,
            width: 120,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.palette.border,
          }}
        >
          <Ionicons name={p.icon} size={50} color={theme.palette.primary} style={{ marginBottom: spacing.sm }} />
          <SafeText style={{ ...typography.small, color: theme.palette.text, textAlign: 'center' }}>
            {p.title}
          </SafeText>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}

