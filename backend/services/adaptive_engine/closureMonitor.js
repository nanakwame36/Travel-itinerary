/**
 * Closure Monitor
 * Checks for venue closures, holidays, or special events that might affect activities
 */

/**
 * Check trip for closure-related signals
 * @param {Object} trip - Trip object
 * @returns {Promise<Object|null>} Signal object or null
 */
async function check(trip) {
  try {
    if (!trip || !trip.destination || !trip.start_date) {
      return null
    }

    const itineraryData = trip.itinerary_data
    if (!itineraryData || !itineraryData.itinerary) {
      return null
    }

    // Check if trip is active or upcoming (within 30 days)
    const today = new Date()
    const startDate = new Date(trip.start_date)
    const daysUntilTrip = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24))

    if (daysUntilTrip > 30 || daysUntilTrip < -1) {
      return null
    }

    // Check for potential closures
    const closures = []
    const affectedActivities = []

    itineraryData.itinerary.forEach(day => {
      day.activities.forEach(activity => {
        // Check if activity is on a Monday (many museums/venues closed on Mondays)
        const activityDate = new Date(day.date)
        const dayOfWeek = activityDate.getDay()

        if (
          dayOfWeek === 1 &&
          (activity.category === 'museum' || activity.category === 'attraction')
        ) {
          closures.push({
            date: day.date,
            dayOfWeek: 'Monday',
            reason: 'Many venues closed on Mondays',
          })

          affectedActivities.push({
            activityId: activity.id || activity.name,
            activityName: activity.name,
            date: day.date,
            reason: 'Monday closure',
          })
        }

        // Check for common holidays (placeholder - would integrate with holiday API)
        // This is a simplified check
        const month = activityDate.getMonth()
        const dayOfMonth = activityDate.getDate()

        // Example: Christmas (Dec 25)
        if (month === 11 && dayOfMonth === 25) {
          closures.push({
            date: day.date,
            reason: 'Christmas Day - many venues closed',
          })

          affectedActivities.push({
            activityId: activity.id || activity.name,
            activityName: activity.name,
            date: day.date,
            reason: 'Holiday closure',
          })
        }

        // Check if activity has a known closure indicator
        if (activity.notes && activity.notes.toLowerCase().includes('closed')) {
          closures.push({
            date: day.date,
            reason: 'Activity may be closed',
          })

          affectedActivities.push({
            activityId: activity.id || activity.name,
            activityName: activity.name,
            date: day.date,
            reason: 'Potential closure',
          })
        }
      })
    })

    if (closures.length === 0) {
      return null
    }

    const message = `Closure alert: ${affectedActivities.length} activity(ies) may be affected by closures`
    const suggestedChanges = {
      type: 'closure',
      closures,
      affectedActivities,
      recommendations: [
        'Verify venue hours before visiting',
        'Have alternative activities ready',
        'Check official websites for closure notices',
      ],
    }

    return {
      type: 'closure',
      message,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in closureMonitor.check:', error)
    return null
  }
}

module.exports = { check }
