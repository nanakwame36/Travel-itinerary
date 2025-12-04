const express = require('express')

const router = express.Router()
const destinationsController = require('../controllers/destinationsController')

router.get('/popular', destinationsController.getPopularDestinations)
router.get('/search', destinationsController.searchDestination)
router.get('/search-destination', destinationsController.searchDestination) // Alias for consistency
router.get('/reverse-geocode', destinationsController.reverseGeocode)
router.get('/suggestions', destinationsController.getDestinationSuggestions)
router.get('/suggestions/quick', destinationsController.getQuickSuggestions)

module.exports = router
