import React, { createContext, useEffect, useState } from 'react'
import { Appearance } from 'react-native'

import { lightColors } from './lightColors'
import { darkColors } from './darkColors'

export const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  const systemTheme = Appearance.getColorScheme()
  const [themeMode, setThemeMode] = useState('auto')
  const [theme, setTheme] = useState(
    systemTheme === 'dark' ? darkColors : lightColors
  )

  useEffect(() => {
    if (themeMode === 'auto') {
      setTheme(systemTheme === 'dark' ? darkColors : lightColors)
    } else {
      setTheme(themeMode === 'dark' ? darkColors : lightColors)
    }
  }, [themeMode, systemTheme])

  const value = { theme, themeMode, setThemeMode }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

