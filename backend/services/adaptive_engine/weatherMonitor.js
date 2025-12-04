/**
 * Weather Monitor
 * Checks for weather-related issues that might affect activities
 */

const weatherService = require('../weatherService')

/**
 * Check trip for weather-related signals
 * @param {Object} trip - Trip object
 * @returns {Promise<Object|null>} Signal object or null
 */
async function check(trip) {
  try {
    if (!trip || !trip.destination || !trip.start_date) {
      return null
    }

    // Get itinerary data
    const itineraryData = trip.itinerary_data
    if (!itineraryData || !itineraryData.itinerary) {
      return null
    }

    // Check weather for each day
    const today = new Date()
    const startDate = new Date(trip.start_date)
    // const endDate = trip.end_date ? new Date(trip.end_date) : startDate // Unused

    // Only check if trip is within 7 days (active or upcoming)
    const daysUntilTrip = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24))
    if (daysUntilTrip > 7 || daysUntilTrip < -1) {
      return null // Too far in future or already past
    }

    // Get coordinates for destination
    // Try to extract from itinerary or use destination name
    let lat, lon
    if (itineraryData.destinationInfo?.coordinates) {
      lat = itineraryData.destinationInfo.coordinates.lat
      lon = itineraryData.destinationInfo.coordinates.lon
    }

    if (!lat || !lon) {
      // Fallback: try to get from destination name (placeholder)
      return null // Would need geocoding service
    }

    // Get weather forecast
    const weather = await weatherService.getForecast(lat, lon, trip.start_date, 3)

    if (!weather || !weather.daily) {
      return null
    }

    // Check for problematic weather conditions
    const problematicDays = []
    const activitiesAffected = []

    itineraryData.itinerary.forEach((day, _dayIndex) => {
      const dayDate = new Date(day.date)
      const dayWeather = weather.daily.find(w => {
        const wDate = new Date(w.dt * 1000)
        return wDate.toDateString() === dayDate.toDateString()
      })

      if (dayWeather) {
        // Check for rain
        if (dayWeather.rain && dayWeather.rain > 5) {
          problematicDays.push({
            date: day.date,
            issue: 'rain',
            severity: dayWeather.rain > 20 ? 'heavy' : 'moderate',
          })

          // Find outdoor activities that might be affected
          day.activities.forEach(activity => {
            if (activity.category === 'outdoor' || activity.category === 'nature') {
              activitiesAffected.push({
                activityId: activity.id || activity.name,
                activityName: activity.name,
                date: day.date,
                issue: 'rain',
              })
            }
          })
        }

        // Check for extreme temperatures
        if (dayWeather.temp?.max > 35 || dayWeather.temp?.min < -5) {
          problematicDays.push({
            date: day.date,
            issue: 'extreme_temp',
            severity: dayWeather.temp?.max > 35 ? 'hot' : 'cold',
          })
        }

        // Check for high winds
        if (dayWeather.wind_speed > 15) {
          problematicDays.push({
            date: day.date,
            issue: 'wind',
            severity: 'high',
          })
        }
      }
    })

    if (problematicDays.length === 0) {
      return null
    }

    // Create signal
    const message = `Weather alert: ${problematicDays.length} day(s) with adverse conditions detected`
    const suggestedChanges = {
      type: 'weather',
      affectedDays: problematicDays,
      affectedActivities: activitiesAffected,
      recommendations: [
        'Consider moving outdoor activities indoors',
        'Pack appropriate clothing',
        'Have backup indoor activities ready',
      ],
    }

    return {
      type: 'weather',
      message,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in weatherMonitor.check:', error)
    return null
  }
}

module.exports = { check }
