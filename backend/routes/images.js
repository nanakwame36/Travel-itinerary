/**
 * Image Routes
 * Endpoints for fetching destination images
 */

const express = require('express')

const router = express.Router()
const unsplashService = require('../services/unsplashService')

/**
 * GET /api/images/destination/:destination
 * Get image URL for a destination
 *
 * Example: GET /api/images/destination/Paris
 */
router.get('/destination/:destination', async (req, res) => {
  try {
    const { destination } = req.params
    const decodedDestination = decodeURIComponent(destination)

    const imageUrl = await unsplashService.searchDestinationImage(decodedDestination)

    if (imageUrl) {
      res.json({
        success: true,
        destination: decodedDestination,
        imageUrl,
      })
    } else {
      res.status(404).json({
        success: false,
        message: 'No image found for this destination',
      })
    }
  } catch (error) {
    console.error('Error fetching destination image:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch destination image',
      message: error.message,
    })
  }
})

/**
 * POST /api/images/destinations
 * Get images for multiple destinations
 *
 * Body: { destinations: ["Paris", "New York", "Tokyo"] }
 */
router.post('/destinations', async (req, res) => {
  try {
    const { destinations } = req.body

    if (!Array.isArray(destinations) || destinations.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'destinations must be a non-empty array',
      })
    }

    const images = await unsplashService.getDestinationImages(destinations)

    res.json({
      success: true,
      images,
      count: Object.keys(images).length,
    })
  } catch (error) {
    console.error('Error fetching destination images:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch destination images',
      message: error.message,
    })
  }
})

module.exports = router
