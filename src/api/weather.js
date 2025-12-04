import { API_BASE_URL } from '../utils/apiConfig'
import { fetchWithCache, addCacheBuster } from '../utils/cacheUtils'

/**
 * Get current weather for a location (with caching - 30 min TTL)
 */
export const getCurrentWeather = async (lat, lon, options = {}) => {
  try {
    const { forceRefresh = false, units = 'metric' } = options
    const url = `${API_BASE_URL}/weather/current?lat=${lat}&lon=${lon}&units=${units}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'weather'
    )

    return result.data
  } catch (error) {
    console.error('Get current weather error:', error)
    throw error
  }
}

/**
 * Get weather forecast for a location (with caching - 30 min TTL)
 */
export const getWeatherForecast = async (lat, lon, options = {}) => {
  try {
    const { forceRefresh = false, units = 'metric', days = 5 } = options
    const url = `${API_BASE_URL}/weather/forecast?lat=${lat}&lon=${lon}&units=${units}&days=${days}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'weather'
    )

    return result.data
  } catch (error) {
    console.error('Get weather forecast error:', error)
    throw error
  }
}

/**
 * Get weather for a specific date (with caching - 1 hour TTL)
 */
export const getWeatherForDate = async (lat, lon, date, options = {}) => {
  try {
    const { forceRefresh = false, units = 'metric' } = options
    const url = `${API_BASE_URL}/weather/date?lat=${lat}&lon=${lon}&date=${date}&units=${units}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'weather'
    )

    return result.data
  } catch (error) {
    console.error('Get weather for date error:', error)
    throw error
  }
}
