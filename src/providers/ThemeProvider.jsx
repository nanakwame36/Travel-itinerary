// src/providers/ThemeProvider.jsx
import React, { createContext, useState, useEffect } from 'react'
import { Appearance } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getAppTheme } from '../theme'

export const ThemeContext = createContext()

export default function ThemeProvider({ children }) {
  const colorScheme = Appearance.getColorScheme()
  const [themePref, setThemePref] = useState('auto')
  const [theme, setTheme] = useState(() => {
    const initialTheme = getAppTheme('auto', colorScheme === 'dark')
    // Ensure gradient always exists
    if (!initialTheme.gradient || !Array.isArray(initialTheme.gradient)) {
      initialTheme.gradient = ['#1A1A1D', '#1A1A1D']
    }
    return initialTheme
  })

  useEffect(() => {
    AsyncStorage.getItem('USER_THEME').then(setting => {
      if (setting) {
        setThemePref(setting)
        const newTheme = getAppTheme(setting, colorScheme === 'dark')
        // Ensure gradient always exists
        if (!newTheme.gradient || !Array.isArray(newTheme.gradient)) {
          newTheme.gradient = ['#1A1A1D', '#1A1A1D']
        }
        setTheme(newTheme)
      }
    })
  }, [])

  const updateTheme = async pref => {
    setThemePref(pref)
    await AsyncStorage.setItem('USER_THEME', pref)
    const newTheme = getAppTheme(pref, colorScheme === 'dark')
    // Ensure gradient always exists
    if (!newTheme.gradient || !Array.isArray(newTheme.gradient)) {
      newTheme.gradient = ['#1A1A1D', '#1A1A1D']
    }
    setTheme(newTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, themePref }}>
      {children}
    </ThemeContext.Provider>
  )
}

