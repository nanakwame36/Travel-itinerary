const aggregationService = require('../services/aggregationService')

/**
 * Unified search endpoint
 * GET /api/search?query=paris&weather=true&currency=true&pois=true
 */
async function search(req, res) {
  try {
    const { query, weather, currency, pois } = req.query

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        error: 'Query parameter is required (minimum 2 characters)',
      })
    }

    const options = {
      includeWeather: weather === 'true' || weather === '1',
      includeCurrency: currency === 'true' || currency === '1',
      includePOIs: pois === 'true' || pois === '1',
    }

    const results = await aggregationService.searchDestinations(query.trim(), options)

    res.json({
      query: query.trim(),
      count: results.length,
      results,
      options,
    })
  } catch (error) {
    console.error('Aggregation search error:', error)
    res.status(500).json({
      error: 'Failed to search destinations',
      message: error.message,
    })
  }
}

/**
 * Get comprehensive destination details
 * GET /api/search/details?lat=40.7128&lon=-74.0060&weather=true&forecast=true&currency=true&pois=true
 */
async function getDetails(req, res) {
  try {
    const { lat, lon, weather, forecast, currency, pois, description } = req.query

    if (!lat || !lon) {
      return res.status(400).json({
        error: 'Latitude and longitude are required',
      })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        error: 'Invalid latitude or longitude',
      })
    }

    const options = {
      includeWeather: weather !== 'false' && weather !== '0', // Default true
      includeForecast: forecast === 'true' || forecast === '1',
      includeCurrency: currency !== 'false' && currency !== '0', // Default true
      includePOIs: pois !== 'false' && pois !== '0', // Default true
      includeDescription: description !== 'false' && description !== '0', // Default true
    }

    const destination = await aggregationService.getDestinationDetails(
      latitude,
      longitude,
      options
    )

    if (!destination) {
      return res.status(404).json({
        error: 'Destination not found',
      })
    }

    res.json(destination)
  } catch (error) {
    console.error('Aggregation getDetails error:', error)
    res.status(500).json({
      error: 'Failed to get destination details',
      message: error.message,
    })
  }
}

/**
 * Get destination by coordinates (convenience endpoint)
 * GET /api/search/coordinates?lat=40.7128&lon=-74.0060
 */
async function getByCoordinates(req, res) {
  try {
    const { lat, lon } = req.query

    if (!lat || !lon) {
      return res.status(400).json({
        error: 'Latitude and longitude are required',
      })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        error: 'Invalid latitude or longitude',
      })
    }

    const destination = await aggregationService.getDestinationByCoordinates(
      latitude,
      longitude
    )

    if (!destination) {
      return res.status(404).json({
        error: 'Destination not found',
      })
    }

    res.json(destination)
  } catch (error) {
    console.error('Aggregation getByCoordinates error:', error)
    res.status(500).json({
      error: 'Failed to get destination',
      message: error.message,
    })
  }
}

module.exports = {
  search,
  getDetails,
  getByCoordinates,
}
