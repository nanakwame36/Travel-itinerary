// src/theme/index.js
import { Colors } from './colors'
import { getTimeMood, moodToGradient } from './moodEngine'

export function getAppTheme(userPreference = 'auto', systemDark = false) {
  let mode = userPreference

  if (userPreference === 'auto') {
    mode = systemDark ? 'dark' : 'light'
  }

  const palette = mode === 'dark' ? Colors.dark : Colors.light
  const mood = getTimeMood()
  const gradient = moodToGradient(mood)

  return { mode, palette, mood, gradient }
}

