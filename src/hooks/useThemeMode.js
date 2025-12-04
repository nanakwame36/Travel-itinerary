import { useContext } from 'react'

import { ThemeContext } from '../theme/themeContext'

export default function useThemeMode() {
  const { themeMode, setThemeMode } = useContext(ThemeContext)
  return { themeMode, setThemeMode }
}

