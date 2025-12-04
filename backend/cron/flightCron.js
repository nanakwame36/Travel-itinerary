/**
 * Flight Monitor Cron Job
 * Runs every 15 minutes to check for flight delays
 */

const supabase = require('../db/supabaseClient')
const flightMonitor = require('../services/adaptive_engine/flightMonitor')
const signals = require('../services/adaptive_engine/signals')

/**
 * Run flight monitor for all active trips
 */
async function run() {
  try {
    console.log('[FlightCron] Starting flight check...')

    // Get all trips starting within 3 days
    const today = new Date()
    const threeDaysFromNow = new Date(today)
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)

    const { data: trips, error } = await supabase
      .from('trips')
      .select('*')
      .gte('start_date', today.toISOString().split('T')[0])
      .lte('start_date', threeDaysFromNow.toISOString().split('T')[0])
      .in('status', ['planned', 'active'])

    if (error) {
      console.error('[FlightCron] Error fetching trips:', error)
      return
    }

    if (!trips || trips.length === 0) {
      console.log('[FlightCron] No trips starting within 3 days')
      return
    }

    console.log(`[FlightCron] Checking ${trips.length} trip(s)...`)

    let signalsCreated = 0

    for (const trip of trips) {
      try {
        const signal = await flightMonitor.check(trip)

        if (signal) {
          // Check if signal already exists
          const existingSignals = await signals.getSignals(trip.id, 'pending')
          const duplicate = existingSignals.find(
            s =>
              s.type === 'flight_delay' &&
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
            console.log(`[FlightCron] Created flight signal for trip ${trip.id}`)
          }
        }
      } catch (tripError) {
        console.error(`[FlightCron] Error processing trip ${trip.id}:`, tripError)
      }
    }

    console.log(`[FlightCron] Completed. Created ${signalsCreated} signal(s)`)
  } catch (error) {
    console.error('[FlightCron] Error in cron job:', error)
  }
}

module.exports = { run }
