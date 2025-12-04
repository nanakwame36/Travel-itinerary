import { API_BASE_URL } from '../utils/apiConfig'
import { fetchWithCache, addCacheBuster } from '../utils/cacheUtils'

/**
 * Search destinations with multi-source aggregation (with caching)
 * Returns: city_name, country, lat, lon, flag, country_code
 */
export const searchDestinations = async (query, options = {}) => {
  try {
    // Lower minimum to 1 character for faster suggestions
    // This helps users who don't remember exact spelling
    if (!query || query.length < 1) {
      return []
    }

    const { forceRefresh = false, signal: externalSignal } = options
    const url = `${API_BASE_URL}/destinations/search-destination?query=${encodeURIComponent(query)}&limit=20`

    // Create controller for timeout, or use external signal if provided
    const controller = externalSignal ? null : new AbortController()
    const signal = externalSignal || controller.signal
    let timeoutId = null

    // Only add timeout if we created our own controller
    if (controller) {
      timeoutId = setTimeout(() => controller.abort(), 3000)
    }

    try {
      // Use shorter cache for search (more dynamic)
      const result = await fetchWithCache(
        addCacheBuster(url, forceRefresh),
        { forceRefresh, signal },
        'search'
      )

      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      // Check if request was aborted (safely check signal)
      if (signal && signal.aborted) {
        return []
      }

      return result.data
    } catch (error) {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      // Ignore abort errors (expected when user types quickly or timeout)
      if (error.name === 'AbortError' || (signal && signal.aborted)) {
        return []
      }
      throw error
    }
  } catch (error) {
    console.error('Search destinations error:', error)
    // Return empty array on error instead of throwing
    return []
  }
}

/**
 * Get popular destinations (with caching - 1 hour TTL)
 */
export const getPopularDestinations = async (options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/destinations/popular`

    console.log('[API] Fetching popular destinations from:', url)

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'destinations'
    )

    return result.data || []
  } catch (error) {
    console.error('[API] Get popular destinations error:', error)
    // Return empty array instead of throwing to prevent UI blocking
    return []
  }
}

/**
 * Get comprehensive destination suggestions and automated help
 * Returns: activities, best time to visit, travel tips, similar destinations
 */
export const getDestinationSuggestions = async (destination, lat, lon, country = '') => {
  try {
    const params = new URLSearchParams({
      destination,
      lat: lat.toString(),
      lon: lon.toString(),
    })

    if (country) {
      params.append('country', country)
    }

    const url = `${API_BASE_URL}/destinations/suggestions?${params.toString()}`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Get destination suggestions error:', error)
    throw error
  }
}

/**
 * Get quick destination suggestions (lightweight version)
 * Returns: top activities and best time to visit
 */
export const getQuickSuggestions = async (
  destination,
  lat,
  lon,
  tripType = 'leisure',
  options = {}
) => {
  try {
    const { forceRefresh = false } = options
    const params = new URLSearchParams({
      destination,
      lat: lat.toString(),
      lon: lon.toString(),
      tripType: tripType.toLowerCase(), // Include trip type
    })
    
    // Add cache buster if force refresh is requested
    if (forceRefresh) {
      params.append('_t', Date.now().toString())
    }

    const url = `${API_BASE_URL}/destinations/suggestions/quick?${params.toString()}`
    console.log('[API] Fetching quick suggestions:', url)

    // Use external signal if provided, otherwise create one for timeout
    const { signal: externalSignal } = options
    const controller = externalSignal ? null : new AbortController()
    const signal = externalSignal || controller.signal
    let timeoutId = null

    // Only add timeout if we created our own controller
    if (controller) {
      timeoutId = setTimeout(() => controller.abort(), 5000)
    }

    try {
      const response = await fetch(url, { signal })

      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      // Check if request was aborted (safely check signal)
      if (signal && signal.aborted) {
        return {
          destination,
          tripType,
          topActivities: [],
          bestTimeToVisit: null,
        }
      }

      console.log('[API] Response status:', response.status, response.statusText)

      if (!response.ok) {
        const errorText = await response.text()
        console.error('[API] Error response:', errorText)
        throw new Error(`API Error: ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      console.log('[API] Quick suggestions data received:', {
        destination: data.destination,
        tripType: data.tripType,
        activitiesCount: data.topActivities?.length || 0,
        hasTopActivities: !!data.topActivities,
        topActivitiesType: Array.isArray(data.topActivities)
          ? 'array'
          : typeof data.topActivities,
        firstActivity: data.topActivities?.[0],
        fullData: data, // Log full response for debugging
      })
      return data
    } catch (fetchError) {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }

      // Ignore abort errors (expected when user changes trip type quickly or timeout)
      if (
        fetchError.name === 'AbortError' ||
        (signal && signal.aborted) ||
        fetchError.message?.includes('aborted')
      ) {
        return {
          destination,
          tripType,
          topActivities: [],
          bestTimeToVisit: null,
        }
      }
      throw fetchError
    }
  } catch (error) {
    console.error('[API] Get quick suggestions error:', error)
    // Return empty result instead of throwing to prevent UI blocking
    return {
      destination,
      tripType,
      topActivities: [],
      bestTimeToVisit: null,
    }
  }
}
