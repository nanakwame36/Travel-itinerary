import React from 'react'
import { View } from 'react-native'

import useTheme from '../hooks/useTheme'

export default function Timeline() {
  const { theme } = useTheme()
  return (
    <View
      style={{
        position: 'absolute',
        left: 28,
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: theme.palette.border,
      }}
    />
  )
}

