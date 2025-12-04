/**
 * Color Constants
 * Centralized color scheme for the app
 */

export const Colors = {
  // Primary Colors
  primary: '#4A90E2',
  primaryDark: '#357ABD',
  primaryLight: '#E3F2FD',

  // Accent Colors
  accent: '#50C878',
  accentDark: '#3FA863',
  warning: '#FF6B6B',
  warningDark: '#EE5A6F',
  success: '#50C878',

  // Neutral Colors
  background: '#f5f7fa',
  backgroundLight: '#ffffff',
  backgroundDark: '#e8ecf1',
  text: '#333333',
  textSecondary: '#666666',
  textTertiary: '#999999',
  border: '#e0e0e0',

  // Gradients
  gradients: {
    sky: ['#667eea', '#764ba2'],
    ocean: ['#4facfe', '#00f2fe'],
    sunset: ['#fa709a', '#fee140'],
    primary: ['#4A90E2', '#357ABD'],
    success: ['#50C878', '#3FA863'],
    warning: ['#FF6B6B', '#EE5A6F'],
  },

  // Shadows
  shadow: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 6,
    },
    xlarge: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 8,
    },
  },
}

export default Colors
