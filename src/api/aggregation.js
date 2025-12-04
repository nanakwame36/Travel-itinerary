import { API_BASE_URL } from '../utils/apiConfig'
import { fetchWithCache, addCacheBuster } from '../utils/cacheUtils'

/**
 * Unified search endpoint - aggregates destination, weather, currency, POIs
 * GET /api/search?query=paris&weather=true&currency=true&pois=true
 */
export const unifiedSearch = async (query, options = {}) => {
  try {
    if (!query || query.length < 2) {
      return { query, count: 0, results: [] }
    }

    const {
      forceRefresh = false,
      includeWeather = false,
      includeCurrency = false,
      includePOIs = false,
    } = options

    const params = new URLSearchParams({
      query: query.trim(),
    })

    if (includeWeather) params.append('weather', 'true')
    if (includeCurrency) params.append('currency', 'true')
    if (includePOIs) params.append('pois', 'true')

    const url = `${API_BASE_URL}/search?${params.toString()}`

    // Use shorter cache for search (more dynamic)
    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'search'
    )

    return result.data
  } catch (error) {
    console.error('Unified search error:', error)
    return { query, count: 0, results: [] }
  }
}

/**
 * Get comprehensive destination details by coordinates
 * GET /api/search/details?lat=48.8566&lon=2.3522&weather=true&forecast=true&currency=true&pois=true
 */
export const getDestinationDetails = async (lat, lon, options = {}) => {
  try {
    const {
      forceRefresh = false,
      includeWeather = false,
      includeForecast = false,
      includeCurrency = false,
      includePOIs = false,
      includeDescription = false,
    } = options

    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
    })

    if (includeWeather) params.append('weather', 'true')
    if (includeForecast) params.append('forecast', 'true')
    if (includeCurrency) params.append('currency', 'true')
    if (includePOIs) params.append('pois', 'true')
    if (includeDescription) params.append('description', 'true')

    const url = `${API_BASE_URL}/search/details?${params.toString()}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'destinations'
    )

    return result.data
  } catch (error) {
    console.error('Get destination details error:', error)
    throw error
  }
}
