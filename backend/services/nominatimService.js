const axios = require('axios')

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org'

/**
 * Search places using Nominatim (OpenStreetMap)
 * Validates place names and provides accurate coordinates
 * @param {string} query - Search query
 * @param {number} limit - Maximum results
 * @returns {Promise<Array>} Array of places
 */
async function searchPlaces(query, limit = 10) {
  try {
    if (!query || query.length < 2) {
      return []
    }

    const response = await axios.get(`${NOMINATIM_BASE_URL}/search`, {
      params: {
        q: query,
        format: 'json',
        limit,
        addressdetails: 1,
        extratags: 1,
        namedetails: 1,
      },
      headers: {
        'User-Agent': 'TravelItineraryApp/1.0', // Required by Nominatim
      },
      timeout: 5000, // 5 second timeout
    })

    if (response.data && Array.isArray(response.data)) {
      return response.data
        .filter(place => {
          // Filter for cities, towns, villages, etc.
          const type = place.type || ''
          const classType = place.class || ''
          return (
            type === 'city' ||
            type === 'town' ||
            type === 'village' ||
            type === 'administrative' ||
            classType === 'place'
          )
        })
        .map(place => {
          const address = place.address || {}
          return {
            name: place.name || place.display_name?.split(',')[0] || '',
            city_name: place.name || place.display_name?.split(',')[0] || '',
            country: address.country || '',
            country_code: address.country_code?.toUpperCase() || '',
            lat: parseFloat(place.lat) || null,
            lon: parseFloat(place.lon) || null,
            state: address.state || address.region || '',
            type: place.type || 'city',
            importance: place.importance || 0,
            display_name: place.display_name || '',
            // Additional metadata
            _source: 'nominatim',
          }
        })
    }

    return []
  } catch {
    // Silently handle timeout errors - these are expected for slow/unavailable services
    // Only log unexpected errors (not timeouts) - suppressed to reduce log noise
    // if (error.code !== 'ECONNABORTED' && !error.message?.includes('timeout')) {
    //   console.error('Nominatim search error:', error.message);
    // }
    return []
  }
}

/**
 * Reverse geocode coordinates to get place details
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object|null>} Place details
 */
async function reverseGeocode(lat, lon) {
  try {
    const response = await axios.get(`${NOMINATIM_BASE_URL}/reverse`, {
      params: {
        lat,
        lon,
        format: 'json',
        addressdetails: 1,
      },
      headers: {
        'User-Agent': 'TravelItineraryApp/1.0',
      },
      timeout: 5000,
    })

    if (response.data && response.data.address) {
      const address = response.data.address
      return {
        name: response.data.name || address.city || address.town || '',
        city_name: address.city || address.town || address.village || '',
        country: address.country || '',
        country_code: address.country_code?.toUpperCase() || '',
        state: address.state || address.region || '',
        lat: parseFloat(response.data.lat) || lat,
        lon: parseFloat(response.data.lon) || lon,
        display_name: response.data.display_name || '',
        _source: 'nominatim',
      }
    }

    return null
  } catch {
    // Silently handle timeout errors - these are expected
    // Only log unexpected errors (not timeouts) - suppressed to reduce log noise
    // if (error.code !== 'ECONNABORTED' && !error.message?.includes('timeout')) {
    //   console.error('Nominatim reverse geocode error:', error.message);
    // }
    return null
  }
}

module.exports = {
  searchPlaces,
  reverseGeocode,
}
