/**
 * GPS/Geo Monitor
 * Checks for location-related issues (activities too far apart, wrong coordinates, etc.)
 */

/**
 * Check trip for geo-related signals
 * @param {Object} trip - Trip object
 * @returns {Promise<Object|null>} Signal object or null
 */
async function check(trip) {
  try {
    if (!trip || !trip.itinerary_data) {
      return null
    }

    const itineraryData = trip.itinerary_data
    if (!itineraryData.itinerary) {
      return null
    }

    const geoIssues = []
    const affectedActivities = []

    itineraryData.itinerary.forEach(day => {
      const activities = day.activities || []

      // Check for activities that are too far apart
      for (let i = 1; i < activities.length; i++) {
        const prevActivity = activities[i - 1]
        const currActivity = activities[i]

        if (prevActivity.location && currActivity.location) {
          const distance = calculateDistance(
            prevActivity.location.lat,
            prevActivity.location.lon,
            currActivity.location.lat,
            currActivity.location.lon
          )

          // Flag if distance is more than 10km
          if (distance > 10) {
            geoIssues.push({
              date: day.date,
              issue: 'far_distance',
              distance: distance.toFixed(2),
              from: prevActivity.name,
              to: currActivity.name,
            })

            affectedActivities.push({
              activityId: currActivity.id || currActivity.name,
              activityName: currActivity.name,
              date: day.date,
              issue: 'far_from_previous',
              distance: distance.toFixed(2),
            })
          }
        }

        // Check for missing coordinates
        if (
          currActivity.location &&
          (!currActivity.location.lat || !currActivity.location.lon)
        ) {
          geoIssues.push({
            date: day.date,
            issue: 'missing_coordinates',
            activity: currActivity.name,
          })

          affectedActivities.push({
            activityId: currActivity.id || currActivity.name,
            activityName: currActivity.name,
            date: day.date,
            issue: 'missing_location',
          })
        }
      }

      // Check if all activities are in the same general area (clustered)
      if (activities.length > 2) {
        const coordinates = activities
          .map(a => a.location)
          .filter(loc => loc && loc.lat && loc.lon)

        if (coordinates.length > 2) {
          const avgLat =
            coordinates.reduce((sum, c) => sum + c.lat, 0) / coordinates.length
          const avgLon =
            coordinates.reduce((sum, c) => sum + c.lon, 0) / coordinates.length

          const maxDistance = Math.max(
            ...coordinates.map(c => calculateDistance(avgLat, avgLon, c.lat, c.lon))
          )

          // If activities are spread over more than 50km, suggest clustering
          if (maxDistance > 50) {
            geoIssues.push({
              date: day.date,
              issue: 'spread_out',
              maxDistance: maxDistance.toFixed(2),
              recommendation: 'Consider grouping activities by area',
            })
          }
        }
      }
    })

    if (geoIssues.length === 0) {
      return null
    }

    const message = `Location alert: ${geoIssues.length} geo-related issue(s) detected`
    const suggestedChanges = {
      type: 'gps',
      geoIssues,
      affectedActivities,
      recommendations: [
        'Reorganize activities by location',
        'Add transportation between distant activities',
        'Verify activity coordinates',
        'Group nearby activities together',
      ],
    }

    return {
      type: 'gps',
      message,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in geoMonitor.check:', error)
    return null
  }
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(degrees) {
  return (degrees * Math.PI) / 180
}

module.exports = { check }
