const express = require('express')

const router = express.Router()
const prebuiltController = require('../controllers/prebuiltController')

router.get('/', prebuiltController.getPrebuiltItineraries)
router.post('/generate', prebuiltController.generateItinerary)

module.exports = router
