/**
 * Typography System
 * Consistent typography styles across the app
 */

export const typography = {
  // Headings - Much larger and bolder for modern look
  h1: {
    fontSize: 72,
    fontWeight: '900',
    lineHeight: 84,
    letterSpacing: -2,
    fontFamily: 'Inter',
  },
  h2: {
    fontSize: 56,
    fontWeight: '900',
    lineHeight: 64,
    letterSpacing: -1.5,
    fontFamily: 'Inter',
  },
  h3: {
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 52,
    letterSpacing: -1,
    fontFamily: 'Inter',
  },
  h4: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -0.5,
    fontFamily: 'Inter',
  },
  h5: {
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 34,
    letterSpacing: -0.3,
    fontFamily: 'Inter',
  },
  h6: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    letterSpacing: -0.2,
    fontFamily: 'Inter',
  },

  // Body text - Larger and more readable
  bodyLarge: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 36,
    letterSpacing: -0.2,
    fontFamily: 'Inter',
  },
  body: {
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 28,
    letterSpacing: -0.1,
    fontFamily: 'Inter',
  },
  bodySmall: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
    letterSpacing: 0,
    fontFamily: 'Inter',
  },

  // Labels and captions - More visible
  label: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.1,
    fontFamily: 'Inter',
  },
  caption: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    fontFamily: 'Inter',
  },

  // Buttons - Larger and bolder
  buttonLarge: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
    letterSpacing: -0.2,
    fontFamily: 'Inter',
  },
  button: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
    letterSpacing: -0.1,
    fontFamily: 'Inter',
  },
  buttonSmall: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: 0,
    fontFamily: 'Inter',
  },
}

export const colors = {
  primary: '#D4B5A0', // Pink beige
  primaryDark: '#C9A88F', // Darker pink beige
  primaryLight: '#E8D5C4', // Lighter pink beige
  text: {
    primary: '#1A1A1A',
    secondary: '#666666',
    tertiary: '#999999',
    inverse: '#FFFFFF',
  },
  background: {
    white: '#FFFFFF',
    gray: '#F9F9F9',
    lightGray: '#EDEDED',
    dark: '#1A1A1A',
  },
  border: {
    light: '#EDEDED',
    medium: '#DDDDDD',
    dark: '#CCCCCC',
  },
}

export const spacing = {
  xs: 6,
  sm: 12,
  md: 20,
  lg: 32,
  xl: 40,
  xxl: 64,
  xxxl: 80,
}

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
}

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 28,
    elevation: 14,
  },
  // Modern clickable shadows
  clickable: {
    shadowColor: '#D4B5A0', // Pink beige
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  clickableHover: {
    shadowColor: '#D4B5A0', // Pink beige
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
  },
}
