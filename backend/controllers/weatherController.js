const weatherService = require('../services/weatherService')

/**
 * Get current weather for a location
 * GET /api/weather/current?lat=40.7128&lon=-74.0060&units=metric
 */
async function getCurrentWeather(req, res) {
  try {
    const { lat, lon, units = 'metric' } = req.query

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

    const weather = await weatherService.getCurrentWeather(latitude, longitude, units)

    if (!weather) {
      return res.status(404).json({
        error: 'Weather data not found',
      })
    }

    res.json(weather)
  } catch (error) {
    console.error('Weather controller error:', error)
    res.status(500).json({
      error: 'Failed to fetch weather data',
      message: error.message,
    })
  }
}

/**
 * Get weather forecast for a location
 * GET /api/weather/forecast?lat=40.7128&lon=-74.0060&days=5&units=metric
 */
async function getForecast(req, res) {
  try {
    const { lat, lon, days = 5, units = 'metric' } = req.query

    if (!lat || !lon) {
      return res.status(400).json({
        error: 'Latitude and longitude are required',
      })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)
    const daysCount = parseInt(days, 10)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        error: 'Invalid latitude or longitude',
      })
    }

    if (isNaN(daysCount) || daysCount < 1 || daysCount > 5) {
      return res.status(400).json({
        error: 'Days must be between 1 and 5',
      })
    }

    const forecast = await weatherService.getForecast(
      latitude,
      longitude,
      daysCount,
      units
    )

    res.json({
      location: { lat: latitude, lon: longitude },
      forecast,
      units,
    })
  } catch (error) {
    console.error('Forecast controller error:', error)
    res.status(500).json({
      error: 'Failed to fetch forecast',
      message: error.message,
    })
  }
}

/**
 * Get weather for a specific date
 * GET /api/weather/date?lat=40.7128&lon=-74.0060&date=2025-12-01&units=metric
 */
async function getWeatherForDate(req, res) {
  try {
    const { lat, lon, date, units = 'metric' } = req.query

    if (!lat || !lon || !date) {
      return res.status(400).json({
        error: 'Latitude, longitude, and date are required',
      })
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lon)

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({
        error: 'Invalid latitude or longitude',
      })
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        error: 'Invalid date format. Use YYYY-MM-DD',
      })
    }

    const weather = await weatherService.getWeatherForDate(
      latitude,
      longitude,
      date,
      units
    )

    if (!weather) {
      return res.status(404).json({
        error: 'Weather data not found for the specified date',
      })
    }

    res.json(weather)
  } catch (error) {
    console.error('Weather date controller error:', error)
    res.status(500).json({
      error: 'Failed to fetch weather data',
      message: error.message,
    })
  }
}

module.exports = {
  getCurrentWeather,
  getForecast,
  getWeatherForDate,
}
