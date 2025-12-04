const currencyService = require('./currencyService')
const nominatimService = require('./nominatimService')
const openTripMapService = require('./openTripMapService')
const weatherService = require('./weatherService')

/**
 * Unified search aggregation service
 * Combines data from multiple APIs into a single response
 */

/**
 * Search for destinations with aggregated data
 * @param {string} query - Search query (city/destination name)
 * @param {Object} options - Search options
 * @returns {Promise<Array>} Array of destinations with aggregated data
 */
async function searchDestinations(query, options = {}) {
  try {
    const {
      includeWeather = false,
      includeCurrency = false,
      includePOIs = false,
    } = options

    // Step 1: Search destinations from multiple sources
    const [opentripmapResults, nominatimResults] = await Promise.allSettled([
      openTripMapService.searchCities(query, 10),
      nominatimService.searchPlaces(query, 10),
    ])

    // Combine and deduplicate results
    const allResults = []
    const seen = new Set()

    // Process OpenTripMap results
    if (opentripmapResults.status === 'fulfilled' && opentripmapResults.value) {
      opentripmapResults.value.forEach(result => {
        const key = `${result.lat?.toFixed(2)}_${result.lon?.toFixed(2)}`
        if (!seen.has(key) && result.lat && result.lon) {
          seen.add(key)
          allResults.push({
            ...result,
            _source: 'opentripmap',
            _priority: 1, // Higher priority for OpenTripMap
          })
        }
      })
    }

    // Process Nominatim results
    if (nominatimResults.status === 'fulfilled' && nominatimResults.value) {
      nominatimResults.value.forEach(result => {
        const key = `${result.lat?.toFixed(2)}_${result.lon?.toFixed(2)}`
        if (!seen.has(key) && result.lat && result.lon) {
          seen.add(key)
          allResults.push({
            ...result,
            _source: 'nominatim',
            _priority: 2,
          })
        }
      })
    }

    // Sort by priority and limit results
    const sortedResults = allResults
      .sort((a, b) => a._priority - b._priority)
      .slice(0, 10)

    // Step 2: Enrich with additional data (weather, currency, POIs)
    const enrichedResults = await Promise.all(
      sortedResults.map(async destination => {
        const enriched = {
          ...destination,
          id: destination.id || `dest_${destination.lat}_${destination.lon}`,
          name: destination.name || destination.city_name || 'Unknown',
          city: destination.city_name || destination.name || 'Unknown',
          country: destination.country || 'Unknown',
          countryCode: destination.country_code || '',
          coordinates: {
            lat: destination.lat,
            lon: destination.lon,
          },
        }

        // Add weather data if requested
        if (includeWeather && destination.lat && destination.lon) {
          try {
            const weather = await weatherService.getCurrentWeather(
              destination.lat,
              destination.lon,
              'metric'
            )
            if (weather) {
              enriched.weather = {
                temperature: weather.temperature,
                description: weather.description,
                icon: weather.icon,
                humidity: weather.humidity,
                windSpeed: weather.windSpeed,
              }
            }
          } catch (error) {
            console.warn(`Weather fetch failed for ${destination.name}:`, error.message)
          }
        }

        // Add currency data if requested
        if (includeCurrency && destination.country_code) {
          try {
            const currencyInfo = currencyService.getCurrencyByCountry(
              destination.country_code
            )
            if (currencyInfo) {
              enriched.currency = currencyInfo
            }
          } catch (error) {
            console.warn(`Currency fetch failed for ${destination.name}:`, error.message)
          }
        }

        // Add POIs if requested
        if (includePOIs && destination.lat && destination.lon) {
          try {
            const pois = await openTripMapService.getPOIs(
              destination.lat,
              destination.lon,
              'tourism'
            )
            if (pois && pois.length > 0) {
              enriched.pois = pois.slice(0, 5) // Top 5 POIs
            }
          } catch (error) {
            console.warn(`POIs fetch failed for ${destination.name}:`, error.message)
          }
        }

        // Clean up internal fields
        delete enriched._source
        delete enriched._priority
        delete enriched.lat
        delete enriched.lon

        return enriched
      })
    )

    return enrichedResults
  } catch (error) {
    console.error('Aggregation searchDestinations error:', error)
    throw error
  }
}

/**
 * Get comprehensive destination details
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {Object} options - Options for what data to include
 * @returns {Promise<Object>} Comprehensive destination data
 */
async function getDestinationDetails(lat, lon, options = {}) {
  try {
    const {
      includeWeather = true,
      includeForecast = false,
      includeCurrency = true,
      includePOIs = true,
      includeDescription = true,
    } = options

    // Step 1: Reverse geocode to get location info
    const locationInfo = await nominatimService.reverseGeocode(lat, lon)

    if (!locationInfo) {
      throw new Error('Location not found')
    }

    // Step 2: Build base destination object
    const destination = {
      name: locationInfo.name || locationInfo.city_name || 'Unknown',
      city: locationInfo.city_name || locationInfo.name || 'Unknown',
      country: locationInfo.country || 'Unknown',
      countryCode: locationInfo.country_code || '',
      state: locationInfo.state || '',
      coordinates: {
        lat: locationInfo.lat,
        lon: locationInfo.lon,
      },
      displayName: locationInfo.display_name || '',
    }

    // Step 3: Fetch additional data in parallel
    const [weatherData, forecastData, currencyData, poisData, descriptionData] =
      await Promise.allSettled([
        includeWeather
          ? weatherService.getCurrentWeather(lat, lon, 'metric')
          : Promise.resolve(null),
        includeForecast
          ? weatherService.getForecast(lat, lon, 5, 'metric')
          : Promise.resolve(null),
        includeCurrency && locationInfo.country_code
          ? Promise.resolve(
              currencyService.getCurrencyByCountry(locationInfo.country_code)
            )
          : Promise.resolve(null),
        includePOIs
          ? openTripMapService.getPOIs(lat, lon, 'tourism')
          : Promise.resolve(null),
        includeDescription
          ? openTripMapService.getDestinationDetails(lat, lon)
          : Promise.resolve(null),
      ])

    // Add weather data
    if (weatherData.status === 'fulfilled' && weatherData.value) {
      destination.weather = {
        current: {
          temperature: weatherData.value.temperature,
          feelsLike: weatherData.value.feelsLike,
          description: weatherData.value.description,
          icon: weatherData.value.icon,
          humidity: weatherData.value.humidity,
          windSpeed: weatherData.value.windSpeed,
          pressure: weatherData.value.pressure,
          visibility: weatherData.value.visibility,
          sunrise: weatherData.value.sunrise,
          sunset: weatherData.value.sunset,
        },
      }
    }

    // Add forecast data
    if (forecastData.status === 'fulfilled' && forecastData.value) {
      destination.weather.forecast = forecastData.value
    }

    // Add currency data
    if (currencyData.status === 'fulfilled' && currencyData.value) {
      destination.currency = currencyData.value
    }

    // Add POIs
    if (poisData.status === 'fulfilled' && poisData.value) {
      destination.pois = poisData.value.slice(0, 10) // Top 10 POIs
    }

    // Add description
    if (descriptionData.status === 'fulfilled' && descriptionData.value) {
      destination.description = descriptionData.value.description || ''
      destination.image = descriptionData.value.image || ''
    }

    return destination
  } catch (error) {
    console.error('Aggregation getDestinationDetails error:', error)
    throw error
  }
}

/**
 * Get destination by coordinates with all data
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {Object} options - Options
 * @returns {Promise<Object>} Complete destination data
 */
async function getDestinationByCoordinates(lat, lon, options = {}) {
  return getDestinationDetails(lat, lon, {
    includeWeather: true,
    includeForecast: true,
    includeCurrency: true,
    includePOIs: true,
    includeDescription: true,
    ...options,
  })
}

module.exports = {
  searchDestinations,
  getDestinationDetails,
  getDestinationByCoordinates,
}
