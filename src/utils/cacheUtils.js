/**
 * Cache Utilities
 * Handles API response caching with version-based invalidation
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'

// Web fallback for localStorage
const getStorage = () => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    return {
      getItem: key => Promise.resolve(window.localStorage.getItem(key)),
      setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
      removeItem: key => Promise.resolve(window.localStorage.removeItem(key)),
      getAllKeys: () => Promise.resolve(Object.keys(window.localStorage)),
      multiGet: keys =>
        Promise.resolve(keys.map(k => [k, window.localStorage.getItem(k)])),
      multiSet: pairs => {
        pairs.forEach(([k, v]) => window.localStorage.setItem(k, v))
        return Promise.resolve()
      },
      multiRemove: keys => {
        keys.forEach(k => window.localStorage.removeItem(k))
        return Promise.resolve()
      },
    }
  }
  return AsyncStorage
}

const storage = getStorage()

const CACHE_VERSION = '1.0.0' // Increment to invalidate all caches
const CACHE_PREFIX = 'app_cache_'
const CACHE_EXPIRY_PREFIX = 'cache_expiry_'

// Default cache TTL (Time To Live) in milliseconds
const DEFAULT_TTL = {
  destinations: 60 * 60 * 1000, // 1 hour
  trips: 5 * 60 * 1000, // 5 minutes
  weather: 30 * 60 * 1000, // 30 minutes
  currency: 60 * 60 * 1000, // 1 hour
  search: 10 * 60 * 1000, // 10 minutes
  images: 24 * 60 * 60 * 1000, // 24 hours (images rarely change)
}

/**
 * Generate cache key with version
 */
function getCacheKey(key, version = CACHE_VERSION) {
  return `${CACHE_PREFIX}${version}_${key}`
}

/**
 * Generate expiry key
 */
function getExpiryKey(key, version = CACHE_VERSION) {
  return `${CACHE_EXPIRY_PREFIX}${version}_${key}`
}

/**
 * Get cached data if not expired
 */
export async function getCachedData(key, category = 'default') {
  try {
    const cacheKey = getCacheKey(key)
    const expiryKey = getExpiryKey(key)

    // Check expiry
    const expiryStr = await storage.getItem(expiryKey)
    if (expiryStr) {
      const expiry = parseInt(expiryStr, 10)
      if (Date.now() > expiry) {
        // Cache expired, remove it
        await storage.multiRemove([cacheKey, expiryKey])
        return null
      }
    }

    // Get cached data
    const cachedStr = await storage.getItem(cacheKey)
    if (cachedStr) {
      return JSON.parse(cachedStr)
    }

    return null
  } catch (error) {
    console.error('Error getting cached data:', error)
    return null
  }
}

/**
 * Set cached data with TTL
 */
export async function setCachedData(key, data, category = 'default') {
  try {
    const cacheKey = getCacheKey(key)
    const expiryKey = getExpiryKey(key)

    // Calculate expiry time
    const ttl = DEFAULT_TTL[category] || DEFAULT_TTL.search
    const expiry = Date.now() + ttl

    // Store data and expiry
    await storage.multiSet([
      [cacheKey, JSON.stringify(data)],
      [expiryKey, expiry.toString()],
    ])

    return true
  } catch (error) {
    console.error('Error setting cached data:', error)
    return false
  }
}

/**
 * Clear specific cache entry
 */
export async function clearCache(key) {
  try {
    const cacheKey = getCacheKey(key)
    const expiryKey = getExpiryKey(key)
    await storage.multiRemove([cacheKey, expiryKey])
    return true
  } catch (error) {
    console.error('Error clearing cache:', error)
    return false
  }
}

/**
 * Clear all caches (useful for version updates)
 */
export async function clearAllCache() {
  try {
    const keys = await storage.getAllKeys()
    const cacheKeys = keys.filter(
      key => key.startsWith(CACHE_PREFIX) || key.startsWith(CACHE_EXPIRY_PREFIX)
    )
    if (cacheKeys.length > 0) {
      await storage.multiRemove(cacheKeys)
    }
    return true
  } catch (error) {
    console.error('Error clearing all cache:', error)
    return false
  }
}

/**
 * Clear cache by category
 */
export async function clearCacheByCategory(category) {
  try {
    const keys = await storage.getAllKeys()
    const categoryKeys = keys.filter(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        // Extract category from key if stored
        // This is a simple implementation - can be enhanced
        return true // For now, clear all
      }
      return false
    })
    if (categoryKeys.length > 0) {
      await storage.multiRemove(categoryKeys)
    }
    return true
  } catch (error) {
    console.error('Error clearing category cache:', error)
    return false
  }
}

/**
 * Get cache statistics
 */
export async function getCacheStats() {
  try {
    const keys = await storage.getAllKeys()
    const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX))

    let totalSize = 0
    let expiredCount = 0
    let validCount = 0

    for (const key of cacheKeys) {
      const data = await storage.getItem(key)
      if (data) {
        totalSize += data.length
      }

      // Check if expired
      const cacheKey = key.replace(CACHE_PREFIX, '')
      const expiryKey = getExpiryKey(cacheKey)
      const expiryStr = await storage.getItem(expiryKey)

      if (expiryStr) {
        const expiry = parseInt(expiryStr, 10)
        if (Date.now() > expiry) {
          expiredCount++
        } else {
          validCount++
        }
      }
    }

    return {
      totalEntries: cacheKeys.length,
      validEntries: validCount,
      expiredEntries: expiredCount,
      totalSize: totalSize,
      sizeKB: (totalSize / 1024).toFixed(2),
    }
  } catch (error) {
    console.error('Error getting cache stats:', error)
    return null
  }
}

/**
 * Add cache buster to URL
 */
export function addCacheBuster(url, forceRefresh = false) {
  if (forceRefresh) {
    const separator = url.includes('?') ? '&' : '?'
    return `${url}${separator}_t=${Date.now()}`
  }
  return url
}

/**
 * Create fetch with caching
 */
export async function fetchWithCache(url, options = {}, category = 'default') {
  const { forceRefresh = false, ttl, method = 'GET' } = options

  // Only cache GET requests
  if (method !== 'GET') {
    // For non-GET requests, just fetch normally
    const response = await fetch(addCacheBuster(url, forceRefresh), {
      ...options,
      method,
      headers: {
        ...options.headers,
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return {
      data: await response.json(),
      fromCache: false,
    }
  }

  // Generate cache key from URL (without cache buster)
  const cleanUrl =
    url.split('?')[0] +
    (url.includes('?')
      ? url
          .split('?')[1]
          .split('&')
          .filter(p => !p.startsWith('_t='))
          .join('&')
      : '')
  const cacheKey = `fetch_${cleanUrl}`

  // Try to get from cache first (unless force refresh)
  if (!forceRefresh) {
    const cached = await getCachedData(cacheKey, category)
    if (cached) {
      return {
        data: cached,
        fromCache: true,
      }
    }
  }

  // Fetch from network
  try {
    const response = await fetch(addCacheBuster(url, forceRefresh), {
      ...options,
      method: 'GET',
      headers: {
        ...options.headers,
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    // Cache the response
    await setCachedData(cacheKey, data, category)

    return {
      data,
      fromCache: false,
    }
  } catch (error) {
    // Ignore AbortErrors - they're expected when requests are cancelled (e.g., user types quickly)
    if (error.name === 'AbortError' || error.message?.includes('aborted')) {
      // Silently return empty result for aborted requests
      return {
        data: null,
        fromCache: false,
      }
    }

    console.error('Fetch error:', error)

    // Try to return cached data even if expired (offline support)
    if (!forceRefresh) {
      const cached = await getCachedData(cacheKey, category)
      if (cached) {
        return {
          data: cached,
          fromCache: true,
          stale: true,
        }
      }
    }

    throw error
  }
}

export default {
  getCachedData,
  setCachedData,
  clearCache,
  clearAllCache,
  clearCacheByCategory,
  getCacheStats,
  addCacheBuster,
  fetchWithCache,
}
