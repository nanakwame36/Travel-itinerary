const itineraryService = require('../services/itineraryService')

/**
 * Get prebuilt itineraries
 */
async function getPrebuiltItineraries(req, res) {
  try {
    const itineraries = itineraryService.getPrebuiltItineraries()
    res.json(itineraries)
  } catch (error) {
    console.error('Error getting prebuilt itineraries:', error)
    res.status(500).json({ error: 'Failed to fetch prebuilt itineraries' })
  }
}

/**
 * Generate AI itinerary (stub for future OpenAI integration)
 */
async function generateItinerary(req, res) {
  try {
    const { city, days, preferences } = req.body

    if (!city) {
      return res.status(400).json({ error: 'City is required' })
    }

    // TODO: Integrate OpenAI API here
    const itinerary = await itineraryService.generateItinerary(
      city,
      days || 3,
      preferences || []
    )

    res.json(itinerary)
  } catch (error) {
    console.error('Error generating itinerary:', error)
    res.status(500).json({ error: 'Failed to generate itinerary' })
  }
}

module.exports = {
  getPrebuiltItineraries,
  generateItinerary,
}
