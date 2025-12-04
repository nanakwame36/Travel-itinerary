import { API_BASE_URL } from '../utils/apiConfig'
import { fetchWithCache, addCacheBuster } from '../utils/cacheUtils'

/**
 * Get exchange rate between two currencies (with caching - 1 hour TTL)
 */
export const getExchangeRate = async (from, to, options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/currency/rate?from=${from}&to=${to}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'currency'
    )

    return result.data
  } catch (error) {
    console.error('Get exchange rate error:', error)
    throw error
  }
}

/**
 * Convert currency amount (with caching - 1 hour TTL)
 */
export const convertCurrency = async (amount, from, to, options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/currency/convert?amount=${amount}&from=${from}&to=${to}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'currency'
    )

    return result.data
  } catch (error) {
    console.error('Convert currency error:', error)
    throw error
  }
}

/**
 * Get all exchange rates for a base currency (with caching - 1 hour TTL)
 */
export const getAllRates = async (base = 'USD', options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/currency/rates?base=${base}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'currency'
    )

    return result.data
  } catch (error) {
    console.error('Get all rates error:', error)
    throw error
  }
}

/**
 * Get currency info for a country (with caching - 1 hour TTL)
 */
export const getCountryCurrency = async (countryCode, options = {}) => {
  try {
    const { forceRefresh = false } = options
    const url = `${API_BASE_URL}/currency/country?code=${countryCode}`

    const result = await fetchWithCache(
      addCacheBuster(url, forceRefresh),
      { forceRefresh },
      'currency'
    )

    return result.data
  } catch (error) {
    console.error('Get country currency error:', error)
    throw error
  }
}
