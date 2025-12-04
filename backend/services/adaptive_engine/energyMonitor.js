/**
 * Energy/Pacing Monitor
 * Checks if itinerary has pacing issues (too many activities, long walks, etc.)
 */

/**
 * Check trip for energy/pacing-related signals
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

    const pacingIssues = []
    const affectedActivities = []

    itineraryData.itinerary.forEach(day => {
      const activities = day.activities || []

      // Check for too many activities in a day
      if (activities.length > 8) {
        pacingIssues.push({
          date: day.date,
          issue: 'too_many_activities',
          count: activities.length,
          severity: activities.length > 10 ? 'high' : 'moderate',
        })
      }

      // Check for long walks between activities
      let totalWalkTime = 0
      activities.forEach((activity, index) => {
        if (activity.travelTime && activity.travelTime > 30) {
          totalWalkTime += activity.travelTime
          affectedActivities.push({
            activityId: activity.id || activity.name,
            activityName: activity.name,
            date: day.date,
            issue: 'long_walk',
            travelTime: activity.travelTime,
          })
        }

        // Check for back-to-back activities without breaks
        if (index > 0) {
          const prevActivity = activities[index - 1]
          const prevEnd = prevActivity.endTime || '12:00'
          const currStart = activity.startTime || '12:00'

          // Simple time comparison (would need proper parsing in production)
          const timeDiff = getTimeDifference(prevEnd, currStart)
          if (timeDiff < 15 && timeDiff > 0) {
            pacingIssues.push({
              date: day.date,
              issue: 'no_break',
              activity1: prevActivity.name,
              activity2: activity.name,
            })
          }
        }
      })

      if (totalWalkTime > 120) {
        pacingIssues.push({
          date: day.date,
          issue: 'excessive_walking',
          totalMinutes: totalWalkTime,
        })
      }

      // Check for early morning + late night (exhausting)
      const firstActivity = activities[0]
      const lastActivity = activities[activities.length - 1]

      if (firstActivity && lastActivity) {
        const firstTime = parseTime(firstActivity.startTime || '09:00')
        const lastTime = parseTime(lastActivity.endTime || '18:00')

        if (firstTime < 7 && lastTime > 22) {
          pacingIssues.push({
            date: day.date,
            issue: 'exhausting_schedule',
            firstActivity: firstActivity.name,
            lastActivity: lastActivity.name,
          })
        }
      }
    })

    if (pacingIssues.length === 0 && affectedActivities.length === 0) {
      return null
    }

    const message = `Pacing alert: ${pacingIssues.length} day(s) may be too packed`
    const suggestedChanges = {
      type: 'pacing',
      pacingIssues,
      affectedActivities,
      recommendations: [
        'Consider removing some activities',
        'Add breaks between activities',
        'Plan shorter routes',
        'Start later or end earlier',
      ],
    }

    // Attach primary affected activity for UI
    let primaryActivity = null
    if (affectedActivities.length > 0) {
      primaryActivity = affectedActivities[0]
    } else if (pacingIssues.length > 0) {
      // fallback: create a generic pseudo-activity for pacing issues
      primaryActivity = {
        activityId: pacingIssues[0].activityName || pacingIssues[0].issue,
        activityName: pacingIssues[0].activityName || pacingIssues[0].issue,
        date: pacingIssues[0].date,
        issue: pacingIssues[0].issue,
      }
    }

    return {
      type: 'pacing',
      message,
      activity: primaryActivity,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in energyMonitor.check:', error)
    return null
  }
}

/**
 * Helper: Get time difference in minutes
 */
function getTimeDifference(time1, time2) {
  const [h1, m1] = time1.split(':').map(Number)
  const [h2, m2] = time2.split(':').map(Number)
  return h2 * 60 + m2 - (h1 * 60 + m1)
}

/**
 * Helper: Parse time string to hour (0-23)
 */
function parseTime(timeStr) {
  const [hours] = timeStr.split(':').map(Number)
  return hours
}

module.exports = { check }
