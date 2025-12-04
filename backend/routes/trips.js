const express = require('express')

const router = express.Router()
const tripsController = require('../controllers/tripsController')

// AI Itinerary Generation
router.post('/generate-itinerary', tripsController.generateItinerary)

// Trip CRUD
router.get('/user/:userId', tripsController.getUserTrips)
router.get('/:tripId', tripsController.getTripById)
router.post('/', tripsController.createTrip)
router.put('/:tripId', tripsController.updateTrip)
router.patch('/:tripId/edit', tripsController.updateTrip) // Alias for PATCH
router.delete('/:tripId', tripsController.deleteTrip)

module.exports = router
