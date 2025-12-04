/**
 * SafeEmoji Component
 * Replaces emojis with fallback text on web for better compatibility
 */

import React from 'react'
import { Text, Platform } from 'react-native'

/**
 * Emoji to text fallback mapping
 */
const EMOJI_FALLBACKS = {
  '🌧': 'Rain',
  '❌': 'Closed',
  '✈️': 'Flight',
  '😓': 'Pacing',
  '📍': 'Location',
  '🍽': 'Food',
  '👥': 'Group',
  '✨': 'Optimize',
  '⚠️': 'Alert',
  '🌍': 'World',
  '🔔': 'Alert',
  '🎉': 'Success',
  '✅': 'Check',
  '❓': 'Question',
  '💡': 'Idea',
  '🔥': 'Hot',
  '🧪': 'Test',
}

/**
 * Converts emoji to fallback text on web
 * @param {string} emoji - The emoji string
 * @returns {string} - Emoji on native, fallback text on web
 */
function getEmojiFallback(emoji) {
  if (Platform.OS === 'web') {
    return EMOJI_FALLBACKS[emoji] || emoji
  }
  return emoji
}

/**
 * SafeEmoji - Web-safe emoji component
 * Shows emoji on native, fallback text on web
 */
export default function SafeEmoji({ emoji, style, ...props }) {
  const displayText = getEmojiFallback(emoji)

  return (
    <Text style={style} {...props}>
      {displayText}
    </Text>
  )
}

/**
 * Helper function to replace emojis in strings
 * @param {string} text - Text that may contain emojis
 * @returns {string} - Text with emojis replaced on web
 */
export function replaceEmojisInText(text) {
  if (typeof text !== 'string' || Platform.OS !== 'web') {
    return text
  }

  let result = text
  Object.entries(EMOJI_FALLBACKS).forEach(([emoji, fallback]) => {
    result = result.replace(new RegExp(emoji, 'g'), fallback)
  })

  return result
}
