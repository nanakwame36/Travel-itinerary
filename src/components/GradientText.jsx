import React from 'react'
import { Text, Platform } from 'react-native'

/**
 * GradientText Component
 * Creates text with gradient colors for visual interest
 * Uses CSS gradients for web, fallback for native
 */
export default function GradientText({
  children,
  colors: gradientColors = ['#D4B5A0', '#E8D5C4', '#C9A88F'], // Pink beige gradient
  style,
  ...props
}) {
  // For web, use CSS gradient
  if (Platform.OS === 'web') {
    return (
      <Text
        style={[
          style,
          {
            backgroundImage: `linear-gradient(135deg, ${gradientColors.join(', ')})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            color: gradientColors[0], // Fallback color
          },
        ]}
        {...props}
      >
        {children}
      </Text>
    )
  }

  // For native, use the first gradient color as solid (gradient text is complex on native)
  return (
    <Text
      style={[
        style,
        {
          color: gradientColors[0],
        },
      ]}
      {...props}
    >
      {children}
    </Text>
  )
}
