/**
 * Meal Timing Monitor
 * Checks for meal timing issues (too early/late meals, missing meals, etc.)
 */

/**
 * Check trip for meal timing-related signals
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

    const mealIssues = []
    const affectedActivities = []

    itineraryData.itinerary.forEach(day => {
      const activities = day.activities || []
      const meals = activities.filter(
        a =>
          a.category === 'restaurant' ||
          a.category === 'dining' ||
          a.name?.toLowerCase().includes('breakfast') ||
          a.name?.toLowerCase().includes('lunch') ||
          a.name?.toLowerCase().includes('dinner')
      )

      // Check for missing meals
      const hasBreakfast = meals.some(
        m =>
          m.name?.toLowerCase().includes('breakfast') ||
          (m.startTime && parseTime(m.startTime) >= 6 && parseTime(m.startTime) <= 10)
      )
      const hasLunch = meals.some(
        m =>
          m.name?.toLowerCase().includes('lunch') ||
          (m.startTime && parseTime(m.startTime) >= 11 && parseTime(m.startTime) <= 14)
      )
      const hasDinner = meals.some(
        m =>
          m.name?.toLowerCase().includes('dinner') ||
          (m.startTime && parseTime(m.startTime) >= 17 && parseTime(m.startTime) <= 21)
      )

      if (!hasBreakfast && activities.length > 3) {
        mealIssues.push({
          date: day.date,
          issue: 'missing_breakfast',
        })
        
        // Add to affectedActivities for A4 compatibility
        affectedActivities.push({
          activityId: `missing_breakfast_${day.date}`,
          activityName: 'Breakfast',
          date: day.date,
          issue: 'missing_breakfast',
        })
      }

      if (!hasLunch && activities.length > 5) {
        mealIssues.push({
          date: day.date,
          issue: 'missing_lunch',
        })
        
        // Add to affectedActivities for A4 compatibility
        affectedActivities.push({
          activityId: `missing_lunch_${day.date}`,
          activityName: 'Lunch',
          date: day.date,
          issue: 'missing_lunch',
        })
      }

      if (!hasDinner && activities.length > 3) {
        mealIssues.push({
          date: day.date,
          issue: 'missing_dinner',
        })
        
        // Add to affectedActivities for A4 compatibility
        affectedActivities.push({
          activityId: `missing_dinner_${day.date}`,
          activityName: 'Dinner',
          date: day.date,
          issue: 'missing_dinner',
        })
      }

      // Check for meal timing issues
      meals.forEach(meal => {
        const mealTime = parseTime(meal.startTime || '12:00')
        const mealName = meal.name?.toLowerCase() || ''

        // Breakfast too late
        if ((mealName.includes('breakfast') || mealTime < 11) && mealTime > 10) {
          mealIssues.push({
            date: day.date,
            issue: 'late_breakfast',
            activity: meal.name,
            time: meal.startTime,
          })

          affectedActivities.push({
            activityId: meal.id || meal.name,
            activityName: meal.name,
            date: day.date,
            issue: 'meal_timing',
          })
        }

        // Dinner too early
        if ((mealName.includes('dinner') || mealTime > 16) && mealTime < 17) {
          mealIssues.push({
            date: day.date,
            issue: 'early_dinner',
            activity: meal.name,
            time: meal.startTime,
          })

          affectedActivities.push({
            activityId: meal.id || meal.name,
            activityName: meal.name,
            date: day.date,
            issue: 'meal_timing',
          })
        }

        // Very late dinner
        if (mealTime > 22) {
          mealIssues.push({
            date: day.date,
            issue: 'very_late_dinner',
            activity: meal.name,
            time: meal.startTime,
          })
          
          affectedActivities.push({
            activityId: meal.id || meal.name,
            activityName: meal.name,
            date: day.date,
            issue: 'very_late_dinner',
          })
        }
      })

      // Check for long gaps without meals
      for (let i = 1; i < activities.length; i++) {
        const prevActivity = activities[i - 1]
        const currActivity = activities[i]

        const prevIsMeal =
          prevActivity.category === 'restaurant' || prevActivity.category === 'dining'
        const currIsMeal =
          currActivity.category === 'restaurant' || currActivity.category === 'dining'

        if (!prevIsMeal && !currIsMeal) {
          const timeDiff = getTimeDifference(
            prevActivity.endTime || prevActivity.startTime || '12:00',
            currActivity.startTime || '12:00'
          )

          // More than 6 hours without a meal
          if (timeDiff > 360) {
            mealIssues.push({
              date: day.date,
              issue: 'long_gap_without_meal',
              gapHours: (timeDiff / 60).toFixed(1),
            })
            
            // Add the activity after the gap to affectedActivities
            affectedActivities.push({
              activityId: currActivity.id || currActivity.name,
              activityName: currActivity.name,
              date: day.date,
              issue: 'long_gap_without_meal',
            })
          }
        }
      }
    })

    if (mealIssues.length === 0) {
      return null
    }

    const message = `Meal timing alert: ${mealIssues.length} meal-related issue(s) detected`
    const suggestedChanges = {
      type: 'food',
      mealIssues,
      affectedActivities,
      recommendations: [
        'Add missing meals to your itinerary',
        'Adjust meal times to more standard hours',
        'Plan snacks for long gaps',
        'Make restaurant reservations',
      ],
    }

    // Attach primary affected activity for UI
    let primaryActivity = null

    if (affectedActivities.length > 0) {
      primaryActivity = affectedActivities[0]
    } else if (mealIssues.length > 0) {
      primaryActivity = {
        activityId: mealIssues[0].activity || mealIssues[0].issue,
        activityName: mealIssues[0].activity || mealIssues[0].issue,
        date: mealIssues[0].date,
        issue: mealIssues[0].issue,
      }
    }

    return {
      type: 'food',
      message,
      activity: primaryActivity,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in mealTimingMonitor.check:', error)
    return null
  }
}

/**
 * Helper: Parse time string to hour (0-23)
 */
function parseTime(timeStr) {
  const [hours] = timeStr.split(':').map(Number)
  return hours
}

/**
 * Helper: Get time difference in minutes
 */
function getTimeDifference(time1, time2) {
  const [h1, m1] = time1.split(':').map(Number)
  const [h2, m2] = time2.split(':').map(Number)
  return h2 * 60 + m2 - (h1 * 60 + m1)
}

module.exports = { check }
