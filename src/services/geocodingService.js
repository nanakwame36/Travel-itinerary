/**
 * Geocoding Service
 * Handles reverse geocoding (coordinates to city/country)
 */

import { API_BASE_URL } from '../utils/apiConfig'

/**
 * Reverse geocode coordinates to get city and country
 * Uses backend Nominatim service for accuracy
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object>} { city_name, country, country_code, flag }
 */
export const reverseGeocode = async (lat, lon) => {
  try {
    // Use backend Nominatim service
    const response = await fetch(
      `${API_BASE_URL}/destinations/reverse-geocode?lat=${lat}&lon=${lon}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Reverse geocoding error:', error)

    // Fallback: Return coordinates only
    return {
      city_name: 'Unknown Location',
      country: '',
      country_code: '',
      flag: '🌍',
      lat,
      lon,
    }
  }
}

/**
 * Get country flag from country code
 * @param {string} countryCode - ISO country code
 * @returns {string} Flag emoji
 */
export const getFlagFromCode = countryCode => {
  if (!countryCode || countryCode.length !== 2) {
    return '🌍'
  }

  try {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0))

    return String.fromCodePoint(...codePoints)
  } catch (error) {
    return '🌍'
  }
}
