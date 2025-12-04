/**
 * Adaptive Mood Engine
 * Computes UI mood based on time, weather, signals, and itinerary intensity
 */

export function computeMood({ weather, signals, itinerary, hour }) {
  let mood = "balanced"

  // Time-based
  if (hour >= 22 || hour <= 6) mood = "night-calm"
  else if (hour >= 7 && hour <= 11) mood = "morning-fresh"
  else if (hour >= 12 && hour <= 17) mood = "day-active"
  else if (hour >= 18 && hour <= 21) mood = "sunset-warm"

  // Weather conditions
  if (weather === "rain" || weather === "storm") mood = "weather-alert"
  if (weather === "clear" && hour <= 11) mood = "sunny-bright"

  // Signals (AI alerts)
  const hasPacing = signals?.some(s => s.type === "pacing" && s.status === "pending") || false
  const hasFood = signals?.some(s => s.type === "food" && s.status === "pending") || false
  const hasFlight = signals?.some(s => s.type === "flight_delay") || false

  if (hasFlight) mood = "travel-stress"
  else if (hasPacing) mood = "overloaded"
  else if (hasFood) mood = "hungry"

  // Itinerary intensity
  let totalActivities = 0
  if (Array.isArray(itinerary)) {
    itinerary.forEach(d => {
      totalActivities += (d.activities?.length || 0)
    })
  }

  if (totalActivities > 20) mood = "adventurous"
  if (totalActivities < 5) mood = "chilled"

  return mood
}


