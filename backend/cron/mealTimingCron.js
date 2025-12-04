/**
 * Meal Timing Monitor Cron Job
 * Runs every 2 hours to check meal timing
 */

const supabase = require('../db/supabaseClient')
const mealTimingMonitor = require('../services/adaptive_engine/mealTimingMonitor')
const signals = require('../services/adaptive_engine/signals')

/**
 * Run meal timing monitor for all active trips
 */
async function run() {
  try {
    console.log('[MealTimingCron] Starting meal timing check...')

    // Get all active trips
    const today = new Date()
    const thirtyDaysFromNow = new Date(today)
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

    const { data: trips, error } = await supabase
      .from('trips')
      .select('*')
      .gte('start_date', today.toISOString().split('T')[0])
      .lte('start_date', thirtyDaysFromNow.toISOString().split('T')[0])
      .in('status', ['planned', 'active'])

    if (error) {
      console.error('[MealTimingCron] Error fetching trips:', error)
      return
    }

    if (!trips || trips.length === 0) {
      console.log('[MealTimingCron] No active trips found')
      return
    }

    console.log(`[MealTimingCron] Checking ${trips.length} trip(s)...`)

    let signalsCreated = 0

    for (const trip of trips) {
      try {
        const signal = await mealTimingMonitor.check(trip)

        if (signal) {
          // Check if signal already exists
          const existingSignals = await signals.getSignals(trip.id, 'pending')
          const duplicate = existingSignals.find(
            s =>
              s.type === 'food' &&
              JSON.stringify(s.suggested_changes) ===
                JSON.stringify(signal.suggested_changes)
          )

          if (!duplicate) {
            // Get activity from signal
            const activity =
              signal.activity ||
              signal.suggested_changes?.affectedActivities?.[0] ||
              null

            await signals.createSignal(
              trip.id,
              signal.type,
              signal.message,
              signal.suggested_changes,
              activity
            )
            signalsCreated++
            console.log(`[MealTimingCron] Created meal timing signal for trip ${trip.id}`)
          }
        }
      } catch (tripError) {
        console.error(`[MealTimingCron] Error processing trip ${trip.id}:`, tripError)
      }
    }

    console.log(`[MealTimingCron] Completed. Created ${signalsCreated} signal(s)`)
  } catch (error) {
    console.error('[MealTimingCron] Error in cron job:', error)
  }
}

module.exports = { run }
