const supabase = require('../db/supabaseClient')
const openTripMapService = require('../services/openTripMapService')

/**
 * Get popular destinations
 */
async function getPopularDestinations(req, res) {
  try {
    // Try to get from database cache first
    const { data: cachedDestinations, error: cacheError } = await supabase
      .from('popular_destinations')
      .select('*')
      .order('visit_count', { ascending: false })
      .limit(10)

    if (!cacheError && cachedDestinations && cachedDestinations.length > 0) {
      return res.json(cachedDestinations)
    }

    // Fallback to default popular destinations
    const popularDestinations = [
      {
        id: 'paris',
        city_name: 'Paris',
        country: 'France',
        lat: 48.8566,
        lon: 2.3522,
        image_url:
          'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&h=600&fit=crop',
        visit_count: 1000,
      },
      {
        id: 'accra',
        city_name: 'Accra',
        country: 'Ghana',
        lat: 5.6037,
        lon: -0.187,
        image_url:
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
        visit_count: 800,
      },
      {
        id: 'nyc',
        city_name: 'New York',
        country: 'United States',
        lat: 40.7128,
        lon: -74.006,
        image_url:
          'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=600&fit=crop',
        visit_count: 1200,
      },
      {
        id: 'tokyo',
        city_name: 'Tokyo',
        country: 'Japan',
        lat: 35.6762,
        lon: 139.6503,
        image_url:
          'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=600&fit=crop',
        visit_count: 900,
      },
      {
        id: 'dubai',
        city_name: 'Dubai',
        country: 'United Arab Emirates',
        lat: 25.2048,
        lon: 55.2708,
        image_url:
          'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&h=600&fit=crop',
        visit_count: 750,
      },
      {
        id: 'toronto',
        city_name: 'Toronto',
        country: 'Canada',
        lat: 43.6532,
        lon: -79.3832,
        image_url:
          'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=800&h=600&fit=crop',
        visit_count: 600,
      },
      {
        id: 'cairo',
        city_name: 'Cairo',
        country: 'Egypt',
        lat: 30.0444,
        lon: 31.2357,
        image_url:
          'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&h=600&q=80',
        visit_count: 550,
      },
    ]

    res.json(popularDestinations)
  } catch (error) {
    console.error('Error getting popular destinations:', error)
    res.status(500).json({ error: 'Failed to fetch popular destinations' })
  }
}

/**
 * Search destinations with multi-source aggregation
 * 1. Local cache (instant)
 * 2. OpenTripMap autosuggest (global)
 * 3. Nominatim fallback (validation)
 * 4. Smart ranking
 */
async function searchDestination(req, res) {
  try {
    const { query } = req.query

    if (!query || query.length < 2) {
      return res.json([])
    }

    const searchQuery = query.trim()
    const limit = parseInt(req.query.limit) || 20

    // Load utilities
    const { searchLocalCities } = require('../utils/citiesLoader')
    const { getCountryFlag } = require('../utils/flagUtils')
    const { rankResults, mergeResults } = require('../utils/rankingUtils')
    const nominatimService = require('../services/nominatimService')

    // 1. LOCAL CACHE (instant results)
    const localResults = searchLocalCities(searchQuery, limit).map(city => ({
      ...city,
      _source: 'local',
    }))

    // 2. OPENTRIPMAP AUTOSUGGEST (global coverage)
    let openTripMapResults = []
    try {
      openTripMapResults = await openTripMapService.searchCities(searchQuery, limit)
    } catch {
      // Silently handle errors - service already handles timeouts gracefully
    }

    // 3. NOMINATIM FALLBACK (validation + accuracy)
    let nominatimResults = []
    // Only use Nominatim if we have few results or query is specific
    if (localResults.length < 5 || searchQuery.length >= 4) {
      try {
        nominatimResults = await nominatimService.searchPlaces(
          searchQuery,
          Math.min(limit, 10)
        )
      } catch {
        // Silently handle errors - service already handles timeouts gracefully
      }
    }

    // 4. MERGE ALL RESULTS
    const mergedResults = mergeResults(
      localResults,
      mergeResults(openTripMapResults, nominatimResults)
    )

    // 5. SMART RANKING (ensures "Paris, France" appears first, prioritizes travel destinations)
    const rankedResults = rankResults(mergedResults, searchQuery)

    // 6. FILTER OUT NON-TRAVEL DESTINATIONS (keep only actual travel destinations)
    const { isTravelDestination } = require('../utils/travelDestinations')
    const travelDestinations = rankedResults.filter(result => isTravelDestination(result))

    // If we have travel destinations, use them; otherwise fall back to all results
    const finalResults =
      travelDestinations.length > 0 ? travelDestinations : rankedResults

    // 7. ADD FLAG ICONS AND FORMAT
    const formattedResults = finalResults.slice(0, limit).map(result => {
      const countryCode = result.country_code || getCountryCodeFromName(result.country)
      const flag = getCountryFlag(countryCode, result.country)

      return {
        id:
          result.id ||
          `${result.city_name || result.name}_${result.country}`
            .toLowerCase()
            .replace(/\s+/g, '_'),
        city_name: result.city_name || result.name || '',
        name: result.city_name || result.name || '',
        country: result.country || '',
        country_code: countryCode || '',
        flag: flag || '🌍',
        lat: result.lat || null,
        lon: result.lon || null,
        state: result.state || '',
        type: result.type || 'city',
        display_name:
          result.display_name ||
          `${result.city_name || result.name}${result.country ? `, ${result.country}` : ''}`,
      }
    })

    res.json(formattedResults)
  } catch (error) {
    console.error('Error searching destinations:', error)
    res.status(500).json({ error: 'Failed to search destinations' })
  }
}

/**
 * Helper to get country code from country name
 */
function getCountryCodeFromName(countryName) {
  if (!countryName) return null

  const { getCountryCode } = require('../utils/flagUtils')
  return getCountryCode(countryName)
}

/**
 * Reverse geocode coordinates to city/country
 * Uses Nominatim for accurate results
 */
async function reverseGeocode(req, res) {
  try {
    const { lat, lon } = req.query

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude required' })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' })
    }

    // Use Nominatim service
    const nominatimService = require('../services/nominatimService')
    const { getCountryFlag } = require('../utils/flagUtils')

    const result = await nominatimService.reverseGeocode(latitude, longitude)

    if (result) {
      const flag = getCountryFlag(result.country_code, result.country)

      res.json({
        city_name: result.city_name || result.name || 'Unknown Location',
        name: result.city_name || result.name || 'Unknown Location',
        country: result.country || '',
        country_code: result.country_code || '',
        flag: flag || '🌍',
        lat: result.lat || latitude,
        lon: result.lon || longitude,
        state: result.state || '',
        display_name:
          result.display_name ||
          `${result.city_name || result.name}${result.country ? `, ${result.country}` : ''}`,
      })
    } else {
      res.json({
        city_name: 'Unknown Location',
        name: 'Unknown Location',
        country: '',
        country_code: '',
        flag: '🌍',
        lat: latitude,
        lon: longitude,
        state: '',
        display_name: 'Unknown Location',
      })
    }
  } catch (error) {
    console.error('Error reverse geocoding:', error)
    res.status(500).json({ error: 'Failed to reverse geocode' })
  }
}

/**
 * Get comprehensive destination suggestions and automated help
 * GET /api/destinations/suggestions?destination={name}&lat={lat}&lon={lon}&country={country}
 */
async function getDestinationSuggestions(req, res) {
  try {
    const { destination, lat, lon, country } = req.query

    if (!destination) {
      return res.status(400).json({ error: 'Destination name is required' })
    }

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude are required' })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' })
    }

    const suggestionsService = require('../services/destinationSuggestionsService')
    const suggestions = await suggestionsService.getDestinationSuggestions(
      destination,
      latitude,
      longitude,
      country || ''
    )

    res.json(suggestions)
  } catch (error) {
    console.error('Error getting destination suggestions:', error)
    res.status(500).json({ error: 'Failed to get destination suggestions' })
  }
}

/**
 * Get quick destination suggestions (lightweight)
 * GET /api/destinations/suggestions/quick?destination={name}&lat={lat}&lon={lon}
 */
async function getQuickSuggestions(req, res) {
  try {
    const { destination, lat, lon, tripType = 'leisure' } = req.query

    if (!destination || !lat || !lon) {
      return res.status(400).json({ error: 'Destination, lat, and lon are required' })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: 'Invalid coordinates' })
    }

    // Validate trip type
    const validTripTypes = ['leisure', 'business', 'adventure', 'romantic']
    const normalizedTripType = validTripTypes.includes(tripType.toLowerCase())
      ? tripType.toLowerCase()
      : 'leisure'

    console.log('[DestinationsController] getQuickSuggestions:', {
      destination,
      lat: latitude,
      lon: longitude,
      tripType: normalizedTripType,
    })

    const suggestionsService = require('../services/destinationSuggestionsService')
    const suggestions = await suggestionsService.getQuickSuggestions(
      destination,
      latitude,
      longitude,
      normalizedTripType
    )

    console.log('[DestinationsController] Sending response:', {
      destination: suggestions.destination,
      tripType: suggestions.tripType,
      activitiesCount: suggestions.topActivities?.length || 0,
    })

    res.json(suggestions)
  } catch (error) {
    console.error('Error getting quick suggestions:', error)
    res.status(500).json({ error: 'Failed to get quick suggestions' })
  }
}

module.exports = {
  getPopularDestinations,
  searchDestination,
  reverseGeocode,
  getDestinationSuggestions,
  getQuickSuggestions,
}
