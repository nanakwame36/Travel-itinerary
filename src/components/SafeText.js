import React from 'react'
import { Text, Platform } from 'react-native'

export default function SafeText({ children, style }) {
  let sanitized = children
  if (Platform.OS === 'web' && typeof children === 'string') {
    sanitized = children.replace(/\uFEFF/g, '').replace(/\u200B/g, '')
  }
  return <Text style={style}>{sanitized}</Text>
}
