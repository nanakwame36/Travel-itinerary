const express = require('express')

const router = express.Router()
const weatherController = require('../controllers/weatherController')

/**
 * @route   GET /api/weather/current
 * @desc    Get current weather for a location
 * @access  Public
 * @query   lat, lon, units (optional, default: 'metric')
 */
router.get('/current', weatherController.getCurrentWeather)

/**
 * @route   GET /api/weather/forecast
 * @desc    Get weather forecast for a location
 * @access  Public
 * @query   lat, lon, days (optional, default: 5), units (optional, default: 'metric')
 */
router.get('/forecast', weatherController.getForecast)

/**
 * @route   GET /api/weather/date
 * @desc    Get weather for a specific date
 * @access  Public
 * @query   lat, lon, date (YYYY-MM-DD), units (optional, default: 'metric')
 */
router.get('/date', weatherController.getWeatherForDate)

module.exports = router
