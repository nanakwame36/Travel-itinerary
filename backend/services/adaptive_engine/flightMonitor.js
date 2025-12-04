/**
 * Flight Monitor
 * Checks for flight delays or cancellations that might affect trip timing
 */

/**
 * Check trip for flight-related signals
 * @param {Object} trip - Trip object
 * @returns {Promise<Object|null>} Signal object or null
 */
async function check(trip) {
  try {
    if (!trip || !trip.start_date) {
      return null
    }

    const today = new Date()
    const startDate = new Date(trip.start_date)
    const daysUntilTrip = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24))

    // Only check flights if trip is within 3 days
    if (daysUntilTrip > 3 || daysUntilTrip < 0) {
      return null
    }

    // Check if trip has flight information in metadata
    const itineraryData = trip.itinerary_data
    const flightInfo = itineraryData?.flightInfo || trip.flightInfo

    if (!flightInfo) {
      return null // No flight info to monitor
    }

    // Placeholder: In real implementation, would integrate with flight API
    // (e.g., FlightAware, AviationStack, etc.)
    // For now, simulate checking for delays

    const issues = []

    // Simulate checking flight status
    // In production, this would call a flight tracking API
    if (flightInfo.flightNumber) {
      // Placeholder logic: Check if flight is on a day with known delays
      // (e.g., weather, holidays, etc.)
      const dayOfWeek = startDate.getDay()

      // Example: Friday/Sunday flights often have delays
      if (dayOfWeek === 5 || dayOfWeek === 0) {
        issues.push({
          type: 'potential_delay',
          reason: 'High traffic days often experience delays',
          severity: 'moderate',
        })
      }
    }

    if (issues.length === 0) {
      return null
    }

    const message = `Flight alert: Potential delays detected for your trip`
    const suggestedChanges = {
      type: 'flight_delay',
      issues,
      recommendations: [
        'Check flight status 24 hours before departure',
        'Arrive at airport early',
        'Have backup plans for first day activities',
        'Consider travel insurance',
      ],
    }

    return {
      type: 'flight_delay',
      message,
      suggested_changes: suggestedChanges,
    }
  } catch (error) {
    console.error('Error in flightMonitor.check:', error)
    return null
  }
}

module.exports = { check }
