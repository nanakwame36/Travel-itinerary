const axios = require('axios')

const OPENTRIPMAP_API_KEY = process.env.OPENTRIPMAP_API_KEY || ''
const OPENTRIPMAP_BASE_URL = 'https://api.opentripmap.io/0.1/en'

/**
 * Search for cities/destinations using OpenTripMap autosuggest
 * @param {string} query - Search query (city name)
 * @param {number} limit - Maximum results
 * @returns {Promise<Array>} Array of matching destinations
 */
async function searchCities(query, limit = 20) {
  try {
    if (!query || query.length < 2) {
      return []
    }

    // Try autosuggest endpoint first (better for partial matches)
    try {
      const response = await axios.get(`${OPENTRIPMAP_BASE_URL}/places/autosuggest`, {
        params: {
          name: query,
          apikey: OPENTRIPMAP_API_KEY,
          limit,
        },
        timeout: 10000, // Increased to 10 seconds for better reliability
      })

      if (response.data && Array.isArray(response.data)) {
        return response.data.map(place => ({
          name: place.name || '',
          city_name: place.name || '',
          country: place.country || '',
          country_code: place.country_code || '',
          lat: parseFloat(place.point?.lat) || parseFloat(place.lat) || null,
          lon: parseFloat(place.point?.lon) || parseFloat(place.lon) || null,
          type: place.kinds || place.fclass || 'city',
          _source: 'opentripmap',
        }))
      }
    } catch (autosuggestError) {
      // Silently handle timeout errors - don't log or retry
      if (
        autosuggestError.code === 'ECONNABORTED' ||
        autosuggestError.message?.includes('timeout')
      ) {
        return []
      }
      // Only log non-timeout errors (and only once per search session)
      // Suppressed to reduce log noise
      // console.warn('OpenTripMap autosuggest failed, trying geoname:', autosuggestError.message);
    }

    // Fallback to geoname endpoint
    const response = await axios.get(`${OPENTRIPMAP_BASE_URL}/places/geoname`, {
      params: {
        name: query,
        apikey: OPENTRIPMAP_API_KEY,
      },
      timeout: 10000, // Increased to 10 seconds for better reliability
    })

    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      return response.data.map(place => ({
        name: place.name || '',
        city_name: place.name || '',
        country: place.country || '',
        country_code: place.country_code || '',
        lat: parseFloat(place.lat) || null,
        lon: parseFloat(place.lon) || null,
        type: place.fclass || 'city',
        _source: 'opentripmap',
      }))
    }

    return []
  } catch {
    // Silently handle timeout errors - these are expected for slow/unavailable services
    // Don't return mock data here - let the service layer handle fallback
    return []
  }
}

/**
 * Get Points of Interest (POIs) for a location
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {string} category - POI category (restaurant, attraction, etc.)
 * @returns {Promise<Array>} Array of POIs
 */
async function getPOIs(lat, lon, category = 'tourism') {
  try {
    const radius = 5000 // 5km radius
    const response = await axios.get(`${OPENTRIPMAP_BASE_URL}/places/radius`, {
      params: {
        radius,
        lon,
        lat,
        kinds: category,
        apikey: OPENTRIPMAP_API_KEY,
        limit: 20,
      },
      timeout: 10000, // Increased timeout
    })

    if (response.data && response.data.features) {
      return response.data.features.map(feature => ({
        id: feature.properties.xid,
        name: feature.properties.name,
        lat: feature.geometry.coordinates[1],
        lon: feature.geometry.coordinates[0],
        category: feature.properties.kinds,
        description: feature.properties.wikipedia_extracts?.text || '',
      }))
    }

    return []
  } catch {
    // Silently handle timeout errors - these are expected
    // Only log unexpected errors (not timeouts) - suppressed to reduce log noise
    // if (error.code !== 'ECONNABORTED' && !error.message?.includes('timeout')) {
    //   console.error('OpenTripMap getPOIs error:', error.message);
    // }
    return []
  }
}

/**
 * Get destination details by coordinates
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<Object>} Destination details
 */
async function getDestinationDetails(lat, lon) {
  try {
    const response = await axios.get(`${OPENTRIPMAP_BASE_URL}/places/radius`, {
      params: {
        radius: 1000,
        lon,
        lat,
        apikey: OPENTRIPMAP_API_KEY,
        limit: 1,
      },
      timeout: 10000, // Increased timeout
    })

    if (response.data && response.data.features && response.data.features.length > 0) {
      const feature = response.data.features[0]
      return {
        name: feature.properties.name,
        description: feature.properties.wikipedia_extracts?.text || '',
        image: feature.properties.preview?.source || '',
      }
    }

    return null
  } catch {
    // Silently handle timeout errors - these are expected
    // Only log unexpected errors (not timeouts) - suppressed to reduce log noise
    // if (error.code !== 'ECONNABORTED' && !error.message?.includes('timeout')) {
    //   console.error('OpenTripMap getDestinationDetails error:', error.message);
    // }
    return null
  }
}

/**
 * Mock destinations for development (when API key is not available)
 * @unused - Kept for potential future use
 */
// eslint-disable-next-line no-unused-vars
function _getMockDestinations(query) {
  const mockCities = [
    { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, type: 'city' },
    { name: 'Accra', country: 'Ghana', lat: 5.6037, lon: -0.187, type: 'city' },
    {
      name: 'New York',
      country: 'United States',
      lat: 40.7128,
      lon: -74.006,
      type: 'city',
    },
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, type: 'city' },
    {
      name: 'Dubai',
      country: 'United Arab Emirates',
      lat: 25.2048,
      lon: 55.2708,
      type: 'city',
    },
    { name: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832, type: 'city' },
    { name: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, type: 'city' },
  ]

  const queryLower = query.toLowerCase()
  return mockCities.filter(
    city =>
      city.name.toLowerCase().includes(queryLower) ||
      city.country.toLowerCase().includes(queryLower)
  )
}

module.exports = {
  searchCities,
  getPOIs,
  getDestinationDetails,
}
