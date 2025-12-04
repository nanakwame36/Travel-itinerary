import { useState, useEffect } from 'react'
import { Platform } from 'react-native'

import { getPopularDestinations } from '../api/destinations'

/**
 * Hook for managing popular destinations (with caching)
 */
export const useDestinations = (options = {}) => {
  const { forceRefresh = false } = options
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(false) // Start with false - don't block UI
  const [error, setError] = useState(null)
  const [fromCache, setFromCache] = useState(false)

  useEffect(() => {
    // Defer loading on mobile to prioritize search fields rendering
    if (Platform.OS === 'web') {
      loadDestinations()
    } else {
      // On mobile, defer slightly to let search fields render first
      const timer = setTimeout(() => loadDestinations(), 150)
      return () => clearTimeout(timer)
    }
  }, [forceRefresh])

  const loadDestinations = async (refresh = false) => {
    try {
      setLoading(true)
      setError(null)
      console.log('[useDestinations] Loading destinations...')

      // Use cache unless force refresh
      // getPopularDestinations now returns [] on error instead of throwing
      const data = await getPopularDestinations({ forceRefresh: refresh || forceRefresh })
      console.log('[useDestinations] Received data:', data)
      console.log(
        '[useDestinations] Data type:',
        Array.isArray(data) ? 'array' : typeof data
      )
      console.log(
        '[useDestinations] Data length:',
        Array.isArray(data) ? data.length : 'not an array'
      )

      // Ensure data is always an array
      setDestinations(Array.isArray(data) ? data : [])

      // Note: fetchWithCache doesn't return fromCache in current implementation
      // Can be enhanced if needed
    } catch (err) {
      // Even if error occurs, set empty array to prevent blocking
      setError(err.message)
      setDestinations([]) // Set empty array on error
      console.error('[useDestinations] Error loading destinations:', err)
    } finally {
      setLoading(false)
      console.log('[useDestinations] Loading complete')
    }
  }

  return {
    destinations,
    loading,
    error,
    fromCache,
    refetch: () => loadDestinations(true), // Force refresh
  }
}
