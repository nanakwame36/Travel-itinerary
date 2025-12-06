/**
 * Adaptive Engine
 * Main entry point for all monitors
 */

const closureMonitor = require('./closureMonitor')
const energyMonitor = require('./energyMonitor')
const flightMonitor = require('./flightMonitor')
const geoMonitor = require('./geoMonitor')
const groupMonitor = require('./groupMonitor')
const mealTimingMonitor = require('./mealTimingMonitor')
const weatherMonitor = require('./weatherMonitor')
const { autoLayoutItinerary } = require('./smartItineraryLayout')

/**
 * Run all monitors for a trip
 * @param {Object} trip - Trip object
 * @returns {Promise<Array>} Array of signals (or null)
 */
async function runAllMonitors(trip) {
  try {
    const monitors = [
      weatherMonitor,
      closureMonitor,
      flightMonitor,
      energyMonitor,
      geoMonitor,
      groupMonitor,
      mealTimingMonitor,
    ]

    const results = await Promise.all(
      monitors.map(monitor =>
        monitor.check(trip).catch(err => {
          console.error(`Error in monitor ${monitor.constructor.name}:`, err)
          return null
        })
      )
    )

    // Filter out null results
    return results.filter(result => result !== null)
  } catch (error) {
    console.error('Error in runAllMonitors:', error)
    return []
  }
}

/**
 * Run specific monitor
 * @param {string} monitorName - Name of monitor
 * @param {Object} trip - Trip object
 * @returns {Promise<Object|null>} Signal or null
 */
async function runMonitor(monitorName, trip) {
  try {
    const monitors = {
      weather: weatherMonitor,
      closure: closureMonitor,
      flight: flightMonitor,
      energy: energyMonitor,
      pacing: energyMonitor, // Alias
      geo: geoMonitor,
      gps: geoMonitor, // Alias
      group: groupMonitor,
      meal: mealTimingMonitor,
      food: mealTimingMonitor, // Alias
    }

    const monitor = monitors[monitorName.toLowerCase()]
    if (!monitor) {
      throw new Error(`Unknown monitor: ${monitorName}`)
    }

    return await monitor.check(trip)
  } catch (error) {
    console.error(`Error in runMonitor(${monitorName}):`, error)
    return null
  }
}

module.exports = {
  runAllMonitors,
  runMonitor,
  weatherMonitor,
  closureMonitor,
  flightMonitor,
  energyMonitor,
  geoMonitor,
  groupMonitor,
  mealTimingMonitor,
}
