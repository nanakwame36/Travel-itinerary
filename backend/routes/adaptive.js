/**
 * Adaptive Engine Routes
 * Handles adaptive signals and optimization endpoints
 */

const express = require('express')

const router = express.Router()
const adaptiveEngine = require('../services/adaptive_engine')
const signals = require('../services/adaptive_engine/signals')
const smartDayOptimizer = require('../services/adaptive_engine/smartDayOptimizer')
const { autoLayoutItinerary } = require('../services/adaptive_engine/smartItineraryLayout')

/**
 * GET /adaptive/:tripId/signals
 * Get all signals for a trip
 */
router.get('/:tripId/signals', async (req, res) => {
  try {
    const { tripId } = req.params
    const { status } = req.query

    const signalsList = await signals.getSignals(tripId, status || null)

    res.json({
      success: true,
      signals: signalsList,
      count: signalsList.length,
    })
  } catch (error) {
    console.error('Error fetching signals:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch signals',
      message: error.message,
    })
  }
})

/**
 * POST /adaptive/:tripId/applyChanges
 * Apply changes from a specific signal
 */
router.post('/:tripId/applyChanges', async (req, res) => {
  try {
    const { tripId } = req.params
    const { signalId } = req.body

    if (!signalId) {
      return res.status(400).json({
        success: false,
        error: 'signalId is required',
      })
    }

    // Get signal to apply
    const signal = await signals.getSignals(tripId)
    const targetSignal = signal.find(s => s.id === signalId)

    if (!targetSignal) {
      return res.status(404).json({
        success: false,
        error: 'Signal not found',
      })
    }

    // Get trip for auto-layout
    const supabase = require('../db/supabaseClient')
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found',
      })
    }

    // Get active signals for auto-layout
    const activeSignals = await signals.getSignals(tripId, 'pending')

    // Apply smart auto-layout
    const newLayout = await autoLayoutItinerary(trip, activeSignals)

    // Update trip with optimized layout
    const { error: updateError } = await supabase
      .from('trips')
      .update({
        itinerary_data: newLayout,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tripId)

    if (updateError) {
      throw updateError
    }

    // Apply optimization for this specific signal
    const result = await smartDayOptimizer.optimizeDay(tripId)

    // Mark signal as applied
    await signals.markSignalApplied(signalId)

    res.json({
      success: true,
      message: 'Changes applied successfully',
      signal: targetSignal,
      optimization: result,
    })
  } catch (error) {
    console.error('Error applying changes:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to apply changes',
      message: error.message,
    })
  }
})

/**
 * POST /adaptive/:tripId/dismissSignal
 * Dismiss a signal (user doesn't want to apply it)
 */
router.post('/:tripId/dismissSignal', async (req, res) => {
  try {
    // tripId from params is unused - signalId from body is sufficient
    const { signalId } = req.body

    if (!signalId) {
      return res.status(400).json({
        success: false,
        error: 'signalId is required',
      })
    }

    const dismissedSignal = await signals.markSignalDismissed(signalId)

    res.json({
      success: true,
      message: 'Signal dismissed',
      signal: dismissedSignal,
    })
  } catch (error) {
    console.error('Error dismissing signal:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to dismiss signal',
      message: error.message,
    })
  }
})

/**
 * POST /adaptive/:tripId/applyAlternative
 * Replace an activity with an alternative from the alternatives modal
 */
router.post('/:tripId/applyAlternative', async (req, res) => {
  try {
    const { tripId } = req.params
    const { signalId, alternative, activity } = req.body

    // Use alternative or activity (for backward compatibility)
    const activityToUse = alternative || activity

    // A14 Patch - Part 3: Backend Safeguard + Logging Upgrade
    if (!activityToUse || !activityToUse.name && !activityToUse.title) {
      console.warn('[applyAlternative] ❌ Missing activity. Using fallback.')
      return applyFallbackAlternative(signalId, req, res)
    }

    console.log('[applyAlternative] ✅ Received activity:', {
      name: activityToUse.name || activityToUse.title,
      source: activityToUse.source,
      rating: activityToUse.rating,
      category: activityToUse.category,
    })

    if (!signalId) {
      return res.status(400).json({
        success: false,
        error: 'signalId is required',
      })
    }

    const supabase = require('../db/supabaseClient')

    // Get trip to access itinerary
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found',
      })
    }

    // Get signal to find which activity to replace
    const signalsList = await signals.getSignals(tripId)
    const targetSignal = signalsList.find(s => s.id === signalId)

    if (!targetSignal) {
      return res.status(404).json({
        success: false,
        error: 'Signal not found',
      })
    }

    // Parse suggested_changes if it's a string
    let suggestedChanges = targetSignal.suggested_changes || {}
    if (typeof suggestedChanges === 'string') {
      try {
        suggestedChanges = JSON.parse(suggestedChanges)
      } catch (e) {
        suggestedChanges = {}
      }
    }

    // Parse activity from signal if it's a string (for reference)
    let signalActivity = targetSignal.activity
    if (typeof signalActivity === 'string') {
      try {
        signalActivity = JSON.parse(signalActivity)
      } catch (e) {
        signalActivity = null
      }
    }

    // Use the activity from request body (A14 Patch - Part 3)
    const alternativeActivity = activityToUse

    console.log('[applyAlternative] Signal type:', targetSignal.type)
    console.log('[applyAlternative] Suggested changes:', JSON.stringify(suggestedChanges, null, 2))
    console.log('[applyAlternative] Signal activity (reference):', signalActivity)
    console.log('[applyAlternative] Alternative activity (from request):', {
      name: alternativeActivity.name || alternativeActivity.title,
      source: alternativeActivity.source,
      rating: alternativeActivity.rating,
    })

    // Find the activity to replace from the signal
    // For test signals (pacing, food), we may not have specific activities
    let affectedActivity = suggestedChanges.affectedActivities?.[0] || 
                          (signalActivity ? { activityId: signalActivity.id || signalActivity.activityId, activityName: signalActivity.name || signalActivity.activityName || signalActivity.title } : null)

    // For test signals without specific activities, use the signal type to determine the date
    let targetDate = null
    if (!affectedActivity) {
      // Check for pacing or meal issues (test signals)
      if (suggestedChanges.pacingIssues?.[0]) {
        targetDate = suggestedChanges.pacingIssues[0].date
        console.log('[applyAlternative] Found pacing issue with date:', targetDate)
      } else if (suggestedChanges.mealIssues?.[0]) {
        targetDate = suggestedChanges.mealIssues[0].date
        console.log('[applyAlternative] Found meal issue with date:', targetDate)
      }
      
      // Always fallback to trip start date if available
      if (!targetDate && trip.start_date) {
        targetDate = trip.start_date
        console.log('[applyAlternative] Using trip start date as fallback:', targetDate)
      }
      
      // If we have a date but no specific activity, we'll add the alternative to that day
      if (targetDate) {
        console.log('[applyAlternative] Test signal - will add alternative to date:', targetDate)
      } else {
        console.error('[applyAlternative] No date found. Trip start_date:', trip.start_date, 'Signal:', targetSignal.type)
        return res.status(400).json({
          success: false,
          error: 'No activity or date specified in signal to replace',
        })
      }
    } else {
      targetDate = affectedActivity.date || trip.start_date
      console.log('[applyAlternative] Using activity date:', targetDate)
    }

    // Get itinerary data
    let itineraryData = trip.itinerary_data || { itinerary: [] }
    if (typeof itineraryData === 'string') {
      try {
        itineraryData = JSON.parse(itineraryData)
      } catch (e) {
        itineraryData = { itinerary: [] }
      }
    }

    if (!itineraryData.itinerary || !Array.isArray(itineraryData.itinerary)) {
      itineraryData.itinerary = []
    }

    // Normalize target date format
    let normalizedTargetDate = targetDate
    if (targetDate) {
      try {
        if (typeof targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
          normalizedTargetDate = targetDate
        } else {
          normalizedTargetDate = new Date(targetDate).toISOString().split('T')[0]
        }
      } catch (e) {
        console.error('[applyAlternative] Error normalizing date:', e)
        normalizedTargetDate = trip.start_date
      }
    }

    // Find and replace the activity in the itinerary
    let replaced = false
    
    if (affectedActivity && affectedActivity.activityId) {
      // Try to find and replace specific activity
      for (const day of itineraryData.itinerary) {
        if (!day.activities || !Array.isArray(day.activities)) continue

        const activityIndex = day.activities.findIndex(
          a => (a.id && a.id === affectedActivity.activityId) ||
               (a.name && affectedActivity.activityName && a.name.includes(affectedActivity.activityName)) ||
               (a.title && affectedActivity.activityName && a.title.includes(affectedActivity.activityName))
        )

        if (activityIndex !== -1) {
          // Replace the activity with the alternative
          const originalActivity = day.activities[activityIndex]
          day.activities[activityIndex] = {
            ...originalActivity,
            id: originalActivity.id || `alt_${Date.now()}`,
            name: alternativeActivity.title || alternativeActivity.name,
            title: alternativeActivity.title || alternativeActivity.name,
            category: alternativeActivity.category || originalActivity.category,
            description: alternativeActivity.description || originalActivity.description,
            image: alternativeActivity.image || originalActivity.image,
            image_url: alternativeActivity.image || originalActivity.image_url,
            location: alternativeActivity.location || originalActivity.location,
            rating: alternativeActivity.rating || originalActivity.rating,
            replacedFrom: originalActivity.name || originalActivity.title,
            replacedAt: new Date().toISOString(),
            source: alternativeActivity.source || 'alternative',
          }
          replaced = true
          break
        }
      }
    }

    // If not replaced (test signal or activity not found), add to target date
    if (!replaced && normalizedTargetDate) {
      // Find or create day for target date
      let targetDay = itineraryData.itinerary.find(d => {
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
        return dayDate === normalizedTargetDate
      })

      // Create day if it doesn't exist
      if (!targetDay) {
        targetDay = {
          date: normalizedTargetDate,
          activities: [],
        }
        itineraryData.itinerary.push(targetDay)
        itineraryData.itinerary.sort((a, b) => new Date(a.date) - new Date(b.date))
      }

      // Add alternative activity to the day
      if (!targetDay.activities) {
        targetDay.activities = []
      }

      targetDay.activities.push({
        id: `alt_${Date.now()}`,
        name: alternativeActivity.title || alternativeActivity.name,
        title: alternativeActivity.title || alternativeActivity.name,
        category: alternativeActivity.category || 'Activity',
        description: alternativeActivity.description || '',
        image: alternativeActivity.image,
        image_url: alternativeActivity.image,
        location: alternativeActivity.location,
        rating: alternativeActivity.rating,
        source: alternativeActivity.source || 'alternative',
        start_time: '10:00',
        addedFromSignal: targetSignal.type,
        addedAt: new Date().toISOString(),
      })
      replaced = true
      console.log('[applyAlternative] Added alternative activity to day:', normalizedTargetDate)
    }

    // Apply smart auto-layout after adding alternative
    const activeSignals = await signals.getSignals(tripId, 'pending')
    const optimizedLayout = await autoLayoutItinerary(
      { ...trip, itinerary_data: itineraryData },
      activeSignals
    )

    // Update trip with optimized layout
    const { error: updateError } = await supabase
      .from('trips')
      .update({
        itinerary_data: optimizedLayout,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tripId)

    if (updateError) {
      throw updateError
    }

    // Mark signal as applied
    await signals.markSignalApplied(signalId)

    res.json({
      success: true,
      message: 'Alternative activity applied successfully',
      replaced,
      itinerary: optimizedLayout,
    })
  } catch (error) {
    console.error('Error applying alternative:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to apply alternative',
      message: error.message,
    })
  }
})

/**
 * POST /adaptive/:tripId/optimize
 * Run full optimization based on all active signals
 */
router.post('/:tripId/optimize', async (req, res) => {
  try {
    const { tripId } = req.params

    // Get trip for auto-layout
    const supabase = require('../db/supabaseClient')
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found',
      })
    }

    // Get active signals for auto-layout
    const activeSignals = await signals.getSignals(tripId, 'pending')

    // Run full optimization (which includes auto-layout internally)
    const result = await smartDayOptimizer.optimizeDay(tripId)

    // Always return itinerary, even if no signals
    res.json({
      success: result.success !== false, // Convert false to true for backward compatibility
      message: result.message,
      itinerary: result.itinerary || null, // Always include itinerary field
      signalsApplied: result.signalsApplied || 0,
    })
  } catch (error) {
    console.error('Error optimizing trip:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to optimize trip',
      message: error.message,
    })
  }
})

/**
 * POST /adaptive/:tripId/test-signals
 * Create test signals for a trip (for testing purposes)
 */
router.post('/:tripId/test-signals', async (req, res) => {
  try {
    const { tripId } = req.params

    // Get trip data
    const supabase = require('../db/supabaseClient')
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found',
      })
    }

    // Create test signals - use trip start date
    const tripStartDate = trip.start_date || new Date().toISOString().split('T')[0]

    const testSignals = [
      {
        type: 'pacing',
        message: 'Too many activities scheduled for today. Consider adding breaks.',
        suggested_changes: {
          pacingIssues: [
            {
              date: tripStartDate,
              issue: 'too_many_activities',
            },
          ],
        },
      },
      {
        type: 'food',
        message: 'Missing lunch break in your itinerary. Consider adding a meal.',
        suggested_changes: {
          mealIssues: [
            {
              date: tripStartDate,
              issue: 'missing_lunch',
            },
          ],
        },
      },
    ]

    // Create signals in database
    const createdSignals = []
    for (const signal of testSignals) {
      const created = await signals.createSignal(
        tripId,
        signal.type,
        signal.message,
        signal.suggested_changes,
        null // Test signals don't have activities
      )
      createdSignals.push(created)
    }

    res.json({
      success: true,
      message: `Created ${createdSignals.length} test signal(s)`,
      signals: createdSignals,
    })
  } catch (error) {
    console.error('Error creating test signals:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to create test signals',
      message: error.message,
    })
  }
})

/**
 * POST /adaptive/:tripId/check
 * Manually trigger all monitors for a trip (for testing)
 */
router.post('/:tripId/check', async (req, res) => {
  try {
    const { tripId } = req.params

    // Get trip data
    const supabase = require('../db/supabaseClient')
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found',
      })
    }

    // Run all monitors
    const signalsList = await adaptiveEngine.runAllMonitors(trip)

    // Create signals in database
    const createdSignals = []
    for (const signal of signalsList) {
      // Get activity from monitor OR suggested_changes
      const activity =
        signal.activity ||
        signal.suggested_changes?.affectedActivities?.[0] ||
        null

      // Create DB signal (pending) with activity
      const created = await signals.createSignal(
        tripId,
        signal.type,
        signal.message,
        signal.suggested_changes,
        activity
      )

      createdSignals.push(created)
    }

    res.json({
      success: true,
      message: `Checked trip and created ${createdSignals.length} signal(s)`,
      signals: createdSignals, // includes activity metadata
    })
  } catch (error) {
    console.error('Error checking trip:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to check trip',
      message: error.message,
    })
  }
})

/**
 * A14 Patch - Part 4: Fallback Alternative Creation
 * Creates a fallback activity when the request doesn't include a valid activity
 */
async function applyFallbackAlternative(signalId, req, res) {
  try {
    const { tripId } = req.params
    const supabase = require('../db/supabaseClient')

    console.log('[applyAlternative] ⚠ Using fallback alternative')

    // Get trip
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId)
      .single()

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        error: 'Trip not found',
      })
    }

    // Get signal
    const signalsList = await signals.getSignals(tripId)
    const targetSignal = signalsList.find(s => s.id === signalId)

    if (!targetSignal) {
      return res.status(404).json({
        success: false,
        error: 'Signal not found',
      })
    }

    // Create fallback activity
    const fallback = {
      id: `alt_${Date.now()}`,
      name: 'Suggested Activity',
      title: 'Suggested Activity',
      category: 'general',
      source: 'fallback',
      start_time: '10:00',
      addedFromSignal: 'fallback',
      description: 'Alternative activity suggested by the system',
    }

    // Get itinerary data
    let itineraryData = trip.itinerary_data || { itinerary: [] }
    if (typeof itineraryData === 'string') {
      try {
        itineraryData = JSON.parse(itineraryData)
      } catch (e) {
        itineraryData = { itinerary: [] }
      }
    }

    if (!itineraryData.itinerary || !Array.isArray(itineraryData.itinerary)) {
      itineraryData.itinerary = []
    }

    // Use trip start date as target date
    const targetDate = trip.start_date || new Date().toISOString().split('T')[0]
    let normalizedTargetDate = targetDate
    try {
      if (typeof targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
        normalizedTargetDate = targetDate
      } else {
        normalizedTargetDate = new Date(targetDate).toISOString().split('T')[0]
      }
    } catch (e) {
      normalizedTargetDate = new Date().toISOString().split('T')[0]
    }

    // Find or create day
    let targetDay = itineraryData.itinerary.find(d => {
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
      return dayDate === normalizedTargetDate
    })

    if (!targetDay) {
      targetDay = {
        date: normalizedTargetDate,
        activities: [],
      }
      itineraryData.itinerary.push(targetDay)
      itineraryData.itinerary.sort((a, b) => new Date(a.date) - new Date(b.date))
    }

    if (!targetDay.activities) {
      targetDay.activities = []
    }

    targetDay.activities.push(fallback)

    // Update trip
    const { error: updateError } = await supabase
      .from('trips')
      .update({
        itinerary_data: itineraryData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tripId)

    if (updateError) {
      throw updateError
    }

    return res.json({
      success: true,
      message: 'Fallback alternative activity added',
      itinerary: itineraryData,
    })
  } catch (error) {
    console.error('[applyAlternative] Error in fallback:', error)
    return res.status(500).json({
      success: false,
      error: 'Failed to apply fallback alternative',
      message: error.message,
    })
  }
}

module.exports = router
