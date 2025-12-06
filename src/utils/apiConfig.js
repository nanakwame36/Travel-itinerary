// Centralized API base URL configuration
// Supports both web and mobile (Expo Go) via environment variable
// Set EXPO_PUBLIC_API_BASE_URL in your app config or .env, e.g.:
// EXPO_PUBLIC_API_BASE_URL=http://192.168.1.23:3000/api

import { Platform } from 'react-native'

const PROD_URL = 'https://your-production-api.com/api'

// In Expo, only EXPO_PUBLIC_ env vars are exposed to the client
const envBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL

// Android emulator uses 10.0.2.2 to access host machine's localhost
// iOS simulator can use localhost directly
// Web uses localhost
const getDefaultLocalUrl = () => {
  if (Platform.OS === 'android') {
    // Android emulator - use 10.0.2.2 to reach host machine
    return 'http://10.0.2.2:3000/api'
  }
  // iOS simulator or web - use localhost
  return 'http://localhost:3000/api'
}

const DEFAULT_LOCAL_URL = getDefaultLocalUrl()

// Normalize URL (remove trailing slash)
const normalizeUrl = url => {
  if (!url) return url
  return url.endsWith('/') ? url.slice(0, -1) : url
}

export const API_BASE_URL =
  normalizeUrl(envBaseUrl) ||
  (__DEV__ ? normalizeUrl(DEFAULT_LOCAL_URL) : normalizeUrl(PROD_URL))
