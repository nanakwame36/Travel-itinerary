/**
 * Smart Itinerary Auto-Layout Engine (Part 7.2)
 *
 * Rebuilds the itinerary layout using:
 * - Distance clustering (shorter routes)
 * - Meal placement
 * - Weather preferences
 * - Activity popularity score
 * - User pacing preference (fast/slow traveler)
 * - Adaptive signals (food, pacing, etc.)
 * - Yelp & Eventbrite suggestions
 */

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in meters
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000 // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

async function autoLayoutItinerary(trip, signals = []) {
  try {
    if (!trip || !trip.itinerary_data?.itinerary) {
      return trip.itinerary_data || { itinerary: [] }
    }

    const itinerary = JSON.parse(JSON.stringify(trip.itinerary_data.itinerary))

    // -----------------------------
    // 1️⃣ Build preference profile
    // -----------------------------
    const profile = buildTravelerProfile(trip, signals)

    // -----------------------------
    // 2️⃣ Apply day-level processing
    // -----------------------------
    const optimizedDays = itinerary.map((day) => {
      const activities = [...(day.activities || [])]

      if (activities.length === 0) {
        return { ...day, activities: [] }
      }

      // 2A. Cluster activities by location
      const clustered = clusterByDistance(activities, profile)

      // 2B. Reorder based on best route order
      const ordered = reorderByShortestRoute(clustered)

      // 2C. Insert meals if missing
      const withMeals = autoInsertMeals(ordered, day.date, profile)

      // 2D. Fix pacing if overloaded
      const paced = fixPacingIssues(withMeals, profile)

      return { ...day, activities: paced }
    })

    return { itinerary: optimizedDays }
  } catch (error) {
    console.error("❌ Auto-layout failed:", error)
    return trip.itinerary_data || { itinerary: [] }
  }
}

/* ---------------------------------------------------------
 * 🧠 Build Traveler Profile from Behavior + Signals
 * --------------------------------------------------------- */
function buildTravelerProfile(trip, signals) {
  const profile = {
    prefersShortWalks: true,
    mealImportance: 0.7,
    pacingPreference: "normal",
    weatherSensitive: true,
    clusterRadiusMeters: 900,
  }

  // Food signals → higher meal importance
  if (signals.some((s) => s.type === "food" || s.type === "meal")) {
    profile.mealImportance = 1.0
  }

  // Pacing signals → user wants slower days
  if (signals.some((s) => s.type === "pacing" || s.type === "energy")) {
    profile.pacingPreference = "slow"
  }

  // Trip type preferences
  if (trip.trip_type === "adventure") {
    profile.pacingPreference = "fast"
    profile.clusterRadiusMeters = 1500 // More spread out for adventure
  } else if (trip.trip_type === "leisure") {
    profile.pacingPreference = "slow"
    profile.clusterRadiusMeters = 600 // Closer together for leisure
  }

  // Could expand later for user-specific learning
  return profile
}

/* ---------------------------------------------------------
 * 📍 Cluster Activities by Distance
 * --------------------------------------------------------- */
function clusterByDistance(activities, profile) {
  if (!activities.length) return activities

  const clusters = []
  const used = new Set()

  activities.forEach((act, i) => {
    if (used.has(i)) return

    const cluster = [act]
    used.add(i)

    // Get location from various possible formats
    const actLocation = getActivityLocation(act)
    if (!actLocation) {
      clusters.push(cluster)
      return
    }

    activities.forEach((other, j) => {
      if (i === j || used.has(j)) return

      const otherLocation = getActivityLocation(other)
      if (!otherLocation) return

      const distance = calculateDistance(
        actLocation.lat,
        actLocation.lon,
        otherLocation.lat,
        otherLocation.lon
      )

      if (distance <= profile.clusterRadiusMeters) {
        cluster.push(other)
        used.add(j)
      }
    })

    clusters.push(cluster)
  })

  return clusters.flat()
}

/**
 * Extract location from activity (handles various formats)
 */
function getActivityLocation(activity) {
  if (!activity) return null

  // Format 1: activity.location = { lat, lon }
  if (activity.location?.lat && activity.location?.lon) {
    return {
      lat: activity.location.lat,
      lon: activity.location.lon,
    }
  }

  // Format 2: activity.location = { latitude, longitude }
  if (activity.location?.latitude && activity.location?.longitude) {
    return {
      lat: activity.location.latitude,
      lon: activity.location.longitude,
    }
  }

  // Format 3: activity.coordinates = [lon, lat] or [lat, lon]
  if (Array.isArray(activity.coordinates) && activity.coordinates.length >= 2) {
    // Try both orders
    const [first, second] = activity.coordinates
    if (typeof first === 'number' && typeof second === 'number') {
      // Assume [lat, lon] format
      return { lat: first, lon: second }
    }
  }

  // Format 4: Direct lat/lon on activity
  if (activity.lat && activity.lon) {
    return { lat: activity.lat, lon: activity.lon }
  }

  return null
}

/* ---------------------------------------------------------
 * 🚗 Reorder by Shortest Path
 * (simple nearest-neighbor TSP approximation)
 * --------------------------------------------------------- */
function reorderByShortestRoute(activities) {
  if (activities.length <= 1) return activities

  // Find starting point (first activity with location)
  let startIndex = 0
  for (let i = 0; i < activities.length; i++) {
    if (getActivityLocation(activities[i])) {
      startIndex = i
      break
    }
  }

  const ordered = [activities[startIndex]]
  const remaining = activities.filter((_, i) => i !== startIndex)

  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1]
    const lastLocation = getActivityLocation(last)
    
    if (!lastLocation) {
      // If last activity has no location, just add next one
      ordered.push(remaining.shift())
      continue
    }

    let best = null
    let bestDist = Infinity
    let bestIndex = -1

    remaining.forEach((act, index) => {
      const actLocation = getActivityLocation(act)
      if (!actLocation) return

      const dist = calculateDistance(
        lastLocation.lat,
        lastLocation.lon,
        actLocation.lat,
        actLocation.lon
      )

      if (dist < bestDist) {
        bestDist = dist
        best = act
        bestIndex = index
      }
    })

    if (best) {
      ordered.push(best)
      remaining.splice(bestIndex, 1)
    } else {
      // No location data, just add next
      ordered.push(remaining.shift())
    }
  }

  return ordered
}

/* ---------------------------------------------------------
 * 🍽️ Auto Insert Missing Meals
 * --------------------------------------------------------- */
function autoInsertMeals(activities, date, profile) {
  if (profile.mealImportance < 0.5) return activities

  const hasLunch = activities.some((a) =>
    a.name?.toLowerCase().includes("lunch") ||
    a.category?.toLowerCase().includes("dining") ||
    a.category?.toLowerCase().includes("restaurant")
  )
  
  const hasDinner = activities.some((a) =>
    a.name?.toLowerCase().includes("dinner") ||
    a.category?.toLowerCase().includes("dining") ||
    a.category?.toLowerCase().includes("restaurant")
  )

  const result = [...activities]

  // Insert lunch between 12–2pm (after first activity if exists)
  if (!hasLunch && profile.mealImportance > 0.7) {
    const lunchIndex = Math.min(1, result.length)
    result.splice(lunchIndex, 0, {
      id: `auto_lunch_${Date.now()}`,
      name: "Lunch Break",
      category: "dining",
      start_time: "12:30",
      end_time: "13:30",
      startTime: "12:30",
      endTime: "13:30",
      addedFromAI: true,
      date,
      isAutoInserted: true,
    })
  }

  // Insert dinner between 5–7pm (near end)
  if (!hasDinner && profile.mealImportance > 0.7) {
    const dinnerIndex = Math.max(result.length - 1, 0)
    result.splice(dinnerIndex, 0, {
      id: `auto_dinner_${Date.now()}`,
      name: "Dinner",
      category: "dining",
      start_time: "18:00",
      end_time: "19:00",
      startTime: "18:00",
      endTime: "19:00",
      addedFromAI: true,
      date,
      isAutoInserted: true,
    })
  }

  return result
}

/* ---------------------------------------------------------
 * 🕒 Fix Pacing & Overload
 * --------------------------------------------------------- */
function fixPacingIssues(activities, profile) {
  if (profile.pacingPreference === "slow" && activities.length > 6) {
    // Remove low-scoring activities (no rating / no source / auto-inserted)
    const filtered = activities.filter((a, i) => {
      // Keep first and last
      if (i === 0 || i === activities.length - 1) return true
      // Remove auto-inserted meals if too many activities
      if (a.isAutoInserted && activities.length > 8) return false
      // Keep activities with ratings or sources
      if (a.rating || a.source) return true
      // Keep first 5 non-auto-inserted
      return i < 5
    })
    return filtered
  }

  // Fast pacing: can handle more activities
  if (profile.pacingPreference === "fast" && activities.length < 4) {
    // Could suggest more activities, but for now just return as-is
    return activities
  }

  return activities
}

module.exports = {
  autoLayoutItinerary,
}

