/**
 * Group Monitor
 * Checks for group-related issues (restaurant capacity, group discounts, etc.)
 */

/**
 * Check trip for group-related signals
 * @param {Object} trip - Trip object
 * @returns {Promise<Object|null>} Signal object or null
 */
async function check(trip) {
  try {
    if (!trip || !trip.itinerary_data) {
      return null
    }

    // Check if trip has group size info
    const groupSize = trip.group_size || trip.itinerary_data?.groupSize || 1

    if (groupSize <= 1) {
      return null // Not a group trip
    }

    const itineraryData = trip.itinerary_data
    if (!itineraryData.itinerary) {
      return null
    }

    const groupIssues = []
    const affectedActivities = []

    itineraryData.itinerary.forEach(day => {
      day.activities.forEach(activity => {
        // Check for restaurants that might need reservations for large groups
        if (activity.category === 'restaurant' || activity.category === 'dining') {
          if (groupSize > 6) {
            groupIssues.push({
              date: day.date,
              issue: 'large_group_dining',
              activity: activity.name,
              groupSize,
            })

            affectedActivities.push({
              activityId: activity.id || activity.name,
              activityName: activity.name,
              date: day.date,
              issue: 'reservation_needed',
              groupSize,
            })
          }
        }

        // Check for activities that might have group discounts
        if (activity.category === 'attraction' || activity.category === 'museum') {
          if (groupSize >= 10) {
            groupIssues.push({
              date: day.date,
              issue: 'group_discount_available',
              activity: activity.name,
              groupSize,
            })
          }
        }

        // Check for transportation needs for large groups
        if (groupSize > 8 && activity.location) {
          // Would need to check if there's transportation planned
          // For now, just flag it
          groupIssues.push({
            date: day.date,
            issue: 'transportation_needed',
            activity: activity.name,
            groupSize,
          })
        }
      })
    })

    if (groupIssues.length === 0) {
      return null
    }

    const message = `Group alert: ${groupIssues.length} activity(ies) may need group considerations`
    const suggestedChanges = {
      type: 'group',
      groupIssues,
      affectedActivities,
      groupSize,
      recommendations: [
        'Make restaurant reservations in advance',
        'Check for group discounts',
        'Arrange transportation for large groups',
        'Confirm capacity limits for venues',
      ],
    }

    return {
      type: 'group',
      message,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in groupMonitor.check:', error)
    return null
  }
}

module.exports = { check }
