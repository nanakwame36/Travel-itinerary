/**
 * Weather Monitor Cron Job
 * Runs every 3 hours to check weather for active trips
 */

const supabase = require('../db/supabaseClient')
const signals = require('../services/adaptive_engine/signals')
const weatherMonitor = require('../services/adaptive_engine/weatherMonitor')

/**
 * Run weather monitor for all active trips
 */
async function run() {
  try {
    console.log('[WeatherCron] Starting weather check...')

    // Get all active trips (within 7 days of start date)
    const today = new Date()
    const sevenDaysFromNow = new Date(today)
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7)

    const { data: trips, error } = await supabase
      .from('trips')
      .select('*')
      .gte('start_date', today.toISOString().split('T')[0])
      .lte('start_date', sevenDaysFromNow.toISOString().split('T')[0])
      .in('status', ['planned', 'active'])

    if (error) {
      console.error('[WeatherCron] Error fetching trips:', error)
      return
    }

    if (!trips || trips.length === 0) {
      console.log('[WeatherCron] No active trips found')
      return
    }

    console.log(`[WeatherCron] Checking ${trips.length} trip(s)...`)

    let signalsCreated = 0

    for (const trip of trips) {
      try {
        // Check for weather issues
        const signal = await weatherMonitor.check(trip)

        if (signal) {
          // Check if signal already exists (avoid duplicates)
          const existingSignals = await signals.getSignals(trip.id, 'pending')
          const duplicate = existingSignals.find(
            s =>
              s.type === 'weather' &&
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
            console.log(`[WeatherCron] Created weather signal for trip ${trip.id}`)
          }
        }
      } catch (tripError) {
        console.error(`[WeatherCron] Error processing trip ${trip.id}:`, tripError)
      }
    }

    console.log(`[WeatherCron] Completed. Created ${signalsCreated} signal(s)`)
  } catch (error) {
    console.error('[WeatherCron] Error in cron job:', error)
  }
}

module.exports = { run }
