const express = require('express')

const router = express.Router()
const aggregationController = require('../controllers/aggregationController')

/**
 * Unified Search Aggregation Layer
 * Single endpoint for frontend to call - aggregates all data sources
 */

/**
 * @route   GET /api/search
 * @desc    Unified search endpoint - aggregates destination, weather, currency, POIs
 * @access  Public
 * @query   query (required), weather (optional), currency (optional), pois (optional)
 * @example /api/search?query=paris&weather=true&currency=true&pois=true
 */
router.get('/', aggregationController.search)

/**
 * @route   GET /api/search/details
 * @desc    Get comprehensive destination details by coordinates
 * @access  Public
 * @query   lat, lon (required), weather, forecast, currency, pois, description (optional)
 * @example /api/search/details?lat=40.7128&lon=-74.0060&weather=true&forecast=true
 */
router.get('/details', aggregationController.getDetails)

/**
 * @route   GET /api/search/coordinates
 * @desc    Get complete destination data by coordinates (all data included)
 * @access  Public
 * @query   lat, lon (required)
 * @example /api/search/coordinates?lat=40.7128&lon=-74.0060
 */
router.get('/coordinates', aggregationController.getByCoordinates)

module.exports = router
