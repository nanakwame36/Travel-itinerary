/**
 * Closure Monitor Cron Job
 * Runs every 12 hours to check for closures
 */

const supabase = require('../db/supabaseClient')
const closureMonitor = require('../services/adaptive_engine/closureMonitor')
const signals = require('../services/adaptive_engine/signals')

/**
 * Run closure monitor for all active trips
 */
async function run() {
  try {
    console.log('[ClosureCron] Starting closure check...')

    // Get all active trips (within 30 days of start date)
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
      console.error('[ClosureCron] Error fetching trips:', error)
      return
    }

    if (!trips || trips.length === 0) {
      console.log('[ClosureCron] No active trips found')
      return
    }

    console.log(`[ClosureCron] Checking ${trips.length} trip(s)...`)

    let signalsCreated = 0

    for (const trip of trips) {
      try {
        const signal = await closureMonitor.check(trip)

        if (signal) {
          // Check if signal already exists
          const existingSignals = await signals.getSignals(trip.id, 'pending')
          const duplicate = existingSignals.find(
            s =>
              s.type === 'closure' &&
              JSON.stringify(s.suggested_changes) ===
                JSON.stringify(signal.suggested_changes)
          )

          if (!duplicate) {
            await signals.createSignal(
              trip.id,
              signal.type,
              signal.message,
              signal.suggested_changes
            )
            signalsCreated++
            console.log(`[ClosureCron] Created closure signal for trip ${trip.id}`)
          }
        }
      } catch (tripError) {
        console.error(`[ClosureCron] Error processing trip ${trip.id}:`, tripError)
      }
    }

    console.log(`[ClosureCron] Completed. Created ${signalsCreated} signal(s)`)
  } catch (error) {
    console.error('[ClosureCron] Error in cron job:', error)
  }
}

module.exports = { run }
