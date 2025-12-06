/**
 * Smart Day Optimizer
 * Rebuilds itinerary based on active signals
 * Placeholder logic until AI is integrated
 */

const supabase = require('../../db/supabaseClient')

const signals = require('./signals')
const { autoLayoutItinerary } = require('./smartItineraryLayout')

/**
 * Optimize itinerary for a trip based on active signals
 * @param {string} tripId - Trip ID
 * @returns {Promise<Object>} Optimized itinerary
 */
async function optimizeDay(tripId) {
  try {
    // Load trip data
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      throw new Error('Trip not found')
    }

    // Load active signals
    const activeSignals = await signals.getActiveSignals(tripId)

    console.log('[smartDayOptimizer] Loaded active signals:', activeSignals.length)
    activeSignals.forEach((signal, idx) => {
      console.log(`[smartDayOptimizer] Signal ${idx + 1}:`, {
        type: signal.type,
        message: signal.message,
        suggested_changes: JSON.stringify(signal.suggested_changes, null, 2),
        suggested_changes_type: typeof signal.suggested_changes,
      })
    })

    if (activeSignals.length === 0) {
      return {
        success: false,
        message: 'No active signals to optimize',
        itinerary: trip.itinerary_data,
      }
    }

    // Get current itinerary
    let itineraryData = trip.itinerary_data || { itinerary: [] }
    console.log(
      '[smartDayOptimizer] Current itinerary data:',
      JSON.stringify(itineraryData, null, 2)
    )

    // First apply smart auto-layout (distance clustering, meal insertion, etc.)
    let autoLayoutResult
    try {
      autoLayoutResult = await autoLayoutItinerary(trip, activeSignals)
      console.log('[smartDayOptimizer] Auto-layout result:', {
        hasItinerary: !!autoLayoutResult?.itinerary,
        itineraryLength: autoLayoutResult?.itinerary?.length || 0,
      })
    } catch (layoutError) {
      console.error('[smartDayOptimizer] Auto-layout error:', layoutError)
      // Continue with original itinerary if auto-layout fails
      autoLayoutResult = itineraryData
    }

    // Ensure we have the correct structure
    const layoutOptimized = autoLayoutResult?.itinerary || itineraryData?.itinerary || []
    const baseItinerary = {
      ...itineraryData,
      itinerary: layoutOptimized,
    }

    // Then apply signal-specific optimizations
    const optimizedItinerary = applyOptimizations(baseItinerary, activeSignals)

    // Update trip with optimized itinerary
    const { error: updateError } = await supabase
      .from('trips')
      .update({
        itinerary_data: optimizedItinerary,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tripId)

    if (updateError) {
      throw updateError
    }

    // Mark signals as applied
    for (const signal of activeSignals) {
      await signals.markSignalApplied(signal.id)
    }

    return {
      success: true,
      message: `Optimized itinerary based on ${activeSignals.length} signal(s)`,
      itinerary: optimizedItinerary,
      signalsApplied: activeSignals.length,
    }
  } catch (error) {
    console.error('Error in smartDayOptimizer.optimizeDay:', error)
    throw error
  }
}

/**
 * Apply optimizations to itinerary based on signals
 * @param {Object} itineraryData - Current itinerary data
 * @param {Array} signals - Active signals
 * @returns {Object} Optimized itinerary
 */
function applyOptimizations(itineraryData, signals) {
  // Create a deep copy to avoid mutating original
  const optimized = JSON.parse(JSON.stringify(itineraryData))

  // Ensure itinerary array exists
  if (!optimized.itinerary) {
    optimized.itinerary = []
  }

  console.log('[smartDayOptimizer] Applying optimizations', {
    initialDays: optimized.itinerary.length,
    signalsCount: signals.length,
    signalTypes: signals.map(s => s.type),
  })

  signals.forEach(signal => {
    console.log(
      '[smartDayOptimizer] Processing signal:',
      signal.type,
      signal.suggested_changes
    )

    // Parse suggested_changes if it's a string (Supabase JSONB can be returned as string)
    let suggestedChanges = signal.suggested_changes || {}
    if (typeof suggestedChanges === 'string') {
      try {
        suggestedChanges = JSON.parse(suggestedChanges)
        console.log(
          '[smartDayOptimizer] Parsed suggested_changes from string:',
          suggestedChanges
        )
      } catch (e) {
        console.error('[smartDayOptimizer] Error parsing suggested_changes:', e)
        suggestedChanges = {}
      }
    }

    switch (signal.type) {
      case 'weather':
        // Move outdoor activities indoors or reschedule
        if (suggestedChanges.affectedActivities) {
          suggestedChanges.affectedActivities.forEach(affected => {
            const day = optimized.itinerary.find(d => d.date === affected.date)
            if (day) {
              const activity = day.activities.find(
                a => (a.id || a.name) === affected.activityId
              )
              if (activity) {
                // Add note about weather
                activity.notes = (activity.notes || '') + ` [Weather: ${affected.issue}]`
                // Suggest alternative time or indoor activity
                activity.alternative = 'Consider indoor alternative'
              }
            }
          })
        }
        break

      case 'closure':
        // Mark activities as potentially closed
        if (suggestedChanges.affectedActivities) {
          suggestedChanges.affectedActivities.forEach(affected => {
            const day = optimized.itinerary.find(d => d.date === affected.date)
            if (day) {
              const activity = day.activities.find(
                a => (a.id || a.name) === affected.activityId
              )
              if (activity) {
                activity.notes = (activity.notes || '') + ` [Verify: May be closed]`
                activity.verifyBeforeVisit = true
              }
            }
          })
        }
        break

      case 'pacing':
        // Remove some activities or add breaks
        if (suggestedChanges.pacingIssues) {
          suggestedChanges.pacingIssues.forEach(issue => {
            console.log(
              '[smartDayOptimizer] Processing pacing issue:',
              JSON.stringify(issue, null, 2)
            )
            // Normalize date format (handle both YYYY-MM-DD and other formats)
            let issueDate = null
            if (issue.date) {
              try {
                // If already in YYYY-MM-DD format, use it directly
                if (
                  typeof issue.date === 'string' &&
                  /^\d{4}-\d{2}-\d{2}$/.test(issue.date)
                ) {
                  issueDate = issue.date
                } else {
                  // Otherwise, parse and format
                  issueDate = new Date(issue.date).toISOString().split('T')[0]
                }
              } catch (e) {
                console.error('[smartDayOptimizer] Error parsing date:', issue.date, e)
              }
            }

            console.log(
              '[smartDayOptimizer] Normalized date:',
              issueDate,
              'from original:',
              issue.date
            )

            let day = optimized.itinerary.find(d => {
              if (!d.date) return false
              let dayDate = null
              try {
                if (typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date)) {
                  dayDate = d.date
                } else {
                  dayDate = new Date(d.date).toISOString().split('T')[0]
                }
              } catch {
                return false
              }
              return dayDate === issueDate
            })

            // Create day if it doesn't exist (for test signals)
            if (!day && issueDate) {
              console.log(
                '[smartDayOptimizer] Creating new day for pacing issue:',
                issueDate
              )
              day = {
                date: issueDate,
                activities: [],
              }
              optimized.itinerary.push(day)
              optimized.itinerary.sort((a, b) => new Date(a.date) - new Date(b.date))
              console.log(
                '[smartDayOptimizer] Day created, total days now:',
                optimized.itinerary.length
              )
            }

            if (day) {
              console.log(
                '[smartDayOptimizer] Found/created day, processing pacing:',
                issue.issue
              )
              if (issue.issue === 'too_many_activities') {
                // Remove last few activities if too many
                if (day.activities.length > 8) {
                  const toRemove = day.activities.length - 8
                  day.activities.splice(-toRemove, toRemove)
                  // Only add note if it doesn't already contain it
                  if (!day.notes?.includes('Removed excess activities')) {
                    day.notes =
                      (day.notes || '') + ' [Optimized: Removed excess activities]'
                  }
                } else {
                  // If no activities exist, add a note about pacing (only if not already present)
                  if (!day.notes?.includes('Pacing adjusted')) {
                    day.notes = (day.notes || '') + ' [Optimized: Pacing adjusted]'
                  }
                }
              } else if (issue.issue === 'no_break') {
                // Add break between activities
                const breakActivity = {
                  id: `break_${Date.now()}`,
                  name: 'Break',
                  category: 'break',
                  startTime: issue.activity1?.endTime || '14:00',
                  endTime: issue.activity2?.startTime || '14:30',
                  duration: 30,
                  notes: 'Added break for better pacing',
                }
                // Insert break (simplified - would need proper time sorting)
                const index = day.activities.findIndex(a => a.name === issue.activity2)
                if (index > 0) {
                  day.activities.splice(index, 0, breakActivity)
                } else {
                  // If no activities, just add the break
                  day.activities.push(breakActivity)
                }
              }
            }
          })
        }
        break

      case 'gps':
        // Reorder activities by location
        if (suggestedChanges.geoIssues) {
          suggestedChanges.geoIssues.forEach(issue => {
            const day = optimized.itinerary.find(d => d.date === issue.date)
            if (day && issue.issue === 'spread_out') {
              // Sort activities by location (simplified - would need proper clustering)
              day.activities.sort((a, b) => {
                if (!a.location || !b.location) return 0
                const aDist = calculateDistanceFromCenter(a.location)
                const bDist = calculateDistanceFromCenter(b.location)
                return aDist - bDist
              })
              day.notes = (day.notes || '') + ' [Optimized: Reordered by location]'
            }
          })
        }
        break

      case 'food':
        // Add missing meals
        if (suggestedChanges.mealIssues) {
          suggestedChanges.mealIssues.forEach(issue => {
            console.log(
              '[smartDayOptimizer] Processing meal issue:',
              JSON.stringify(issue, null, 2)
            )
            // Normalize date format (handle both YYYY-MM-DD and other formats)
            let issueDate = null
            if (issue.date) {
              try {
                // If already in YYYY-MM-DD format, use it directly
                if (
                  typeof issue.date === 'string' &&
                  /^\d{4}-\d{2}-\d{2}$/.test(issue.date)
                ) {
                  issueDate = issue.date
                } else {
                  // Otherwise, parse and format
                  issueDate = new Date(issue.date).toISOString().split('T')[0]
                }
              } catch (e) {
                console.error('[smartDayOptimizer] Error parsing date:', issue.date, e)
              }
            }

            console.log(
              '[smartDayOptimizer] Normalized date:',
              issueDate,
              'from original:',
              issue.date
            )

            let day = optimized.itinerary.find(d => {
              if (!d.date) return false
              let dayDate = null
              try {
                if (typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date)) {
                  dayDate = d.date
                } else {
                  dayDate = new Date(d.date).toISOString().split('T')[0]
                }
              } catch {
                return false
              }
              return dayDate === issueDate
            })

            // Create day if it doesn't exist
            if (!day && issueDate) {
              console.log(
                '[smartDayOptimizer] Creating new day for meal issue:',
                issueDate
              )
              day = {
                date: issueDate,
                activities: [],
              }
              optimized.itinerary.push(day)
              // Sort by date
              optimized.itinerary.sort((a, b) => new Date(a.date) - new Date(b.date))
              console.log(
                '[smartDayOptimizer] Day created, total days now:',
                optimized.itinerary.length
              )
            }

            if (day) {
              console.log(
                '[smartDayOptimizer] Found/created day, adding meal:',
                issue.issue
              )

              // Check if this meal already exists to prevent duplicates
              const mealExists = mealName => {
                return day.activities.some(
                  a =>
                    a.name === mealName &&
                    a.category === 'dining' &&
                    a.notes?.includes('Added:')
                )
              }

              if (issue.issue === 'missing_breakfast') {
                if (!mealExists('Breakfast')) {
                  day.activities.unshift({
                    id: `meal_breakfast_${Date.now()}`,
                    name: 'Breakfast',
                    category: 'dining',
                    startTime: '08:00',
                    endTime: '09:00',
                    duration: 60,
                    notes: 'Added: Breakfast',
                  })
                } else {
                  console.log('[smartDayOptimizer] Breakfast already exists, skipping')
                }
              } else if (issue.issue === 'missing_lunch') {
                if (!mealExists('Lunch')) {
                  // Find a good spot for lunch (around 12:00-13:00)
                  const lunchIndex = day.activities.findIndex(
                    a => parseTime(a.startTime || '12:00') >= 12
                  )
                  day.activities.splice(
                    lunchIndex >= 0 ? lunchIndex : day.activities.length,
                    0,
                    {
                      id: `meal_lunch_${Date.now()}`,
                      name: 'Lunch',
                      category: 'dining',
                      startTime: '12:30',
                      endTime: '13:30',
                      duration: 60,
                      notes: 'Added: Lunch',
                    }
                  )
                } else {
                  console.log('[smartDayOptimizer] Lunch already exists, skipping')
                }
              } else if (issue.issue === 'missing_dinner') {
                if (!mealExists('Dinner')) {
                  day.activities.push({
                    id: `meal_dinner_${Date.now()}`,
                    name: 'Dinner',
                    category: 'dining',
                    startTime: '19:00',
                    endTime: '20:30',
                    duration: 90,
                    notes: 'Added: Dinner',
                  })
                } else {
                  console.log('[smartDayOptimizer] Dinner already exists, skipping')
                }
              }
            }
          })
        }
        break

      default:
        // For other signal types, just add notes
        break
    }
  })

  console.log('[smartDayOptimizer] Optimization complete', {
    finalDays: optimized.itinerary.length,
    days: optimized.itinerary.map(d => ({
      date: d.date,
      activities: d.activities?.length || 0,
    })),
  })

  return optimized
}

/**
 * Helper: Calculate distance from center (simplified)
 */
function calculateDistanceFromCenter(location) {
  // Placeholder - would calculate from trip center
  return Math.sqrt(location.lat ** 2 + location.lon ** 2)
}

/**
 * Helper: Parse time string to hour
 */
function parseTime(timeStr) {
  const [hours] = (timeStr || '12:00').split(':').map(Number)
  return hours
}

module.exports = {
  optimizeDay,
}
