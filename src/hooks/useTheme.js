import { useContext } from 'react'
import { ThemeContext } from '../providers/ThemeProvider'
import { getAppTheme } from '../theme'
import { Appearance } from 'react-native'

export default function useTheme() {
  const context = useContext(ThemeContext)
  
  // Safety check: if context is undefined (e.g., component used outside ThemeProvider),
  // return a default theme
  if (!context || !context.theme) {
    const colorScheme = Appearance.getColorScheme()
    const defaultTheme = getAppTheme('auto', colorScheme === 'dark')
    // Ensure gradient always exists
    if (!defaultTheme.gradient || !Array.isArray(defaultTheme.gradient)) {
      defaultTheme.gradient = ['#1A1A1D', '#1A1A1D']
    }
    return {
      theme: defaultTheme,
      updateTheme: () => {},
      themePref: 'auto',
    }
  }
  
  // Ensure theme.gradient exists even if context is valid
  if (context.theme && (!context.theme.gradient || !Array.isArray(context.theme.gradient))) {
    context.theme.gradient = ['#1A1A1D', '#1A1A1D']
  }
  
  return context
}

