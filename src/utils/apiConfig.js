// Centralized API base URL configuration
// Supports both web and mobile (Expo Go) via environment variable
// Set EXPO_PUBLIC_API_BASE_URL in your app config or .env, e.g.:
// EXPO_PUBLIC_API_BASE_URL=http://192.168.1.23:3000/api

const DEFAULT_LOCAL_URL = 'http://localhost:3000/api'
const PROD_URL = 'https://your-production-api.com/api'

// In Expo, only EXPO_PUBLIC_ env vars are exposed to the client
const envBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL

// Normalize URL (remove trailing slash)
const normalizeUrl = url => {
  if (!url) return url
  return url.endsWith('/') ? url.slice(0, -1) : url
}

export const API_BASE_URL =
  normalizeUrl(envBaseUrl) ||
  (__DEV__ ? normalizeUrl(DEFAULT_LOCAL_URL) : normalizeUrl(PROD_URL))
