const { isTravelDestination, getTravelBoost } = require('./travelDestinations')

/**
 * Rank search results by relevance and popularity
 * Smart ranking ensures "Paris, France" appears first when searching "Paris"
 * Prioritizes actual travel destinations over random places
 * @param {Array} results - Array of destination results
 * @param {string} query - Search query
 * @returns {Array} Ranked results
 */
function rankResults(results, query) {
  const queryLower = query.toLowerCase().trim()
  const queryParts = queryLower
    .split(',')
    .map(p => p.trim())
    .filter(Boolean)
  const cityQuery = queryParts[0] || queryLower
  const countryQuery = queryParts[1] || ''

  return results
    .map(result => {
      let score = 0
      const cityName = (result.city_name || result.name || '').toLowerCase()
      const countryName = (result.country || '').toLowerCase()
      const fullName = `${cityName} ${countryName}`.toLowerCase()

      // PERFECT MATCH: "Paris, France" when searching "Paris, France"
      if (countryQuery && cityName === cityQuery && countryName.includes(countryQuery)) {
        score += 2000
      }

      // EXACT CITY MATCH: "Paris" when searching "Paris"
      if (cityName === cityQuery) {
        score += 1500
        // Bonus if it's a well-known city (has country info)
        if (countryName) {
          score += 200
        }
        // But check for major city coordinates FIRST (before other boosts)
        // This ensures NYC ranks above small towns with same name
        const cityKey = cityName.toLowerCase()
        const majorCities = {
          'new york': { lat: 40.7128, lon: -74.006, boost: 2000 },
        }
        if (majorCities[cityKey] && result.lat && result.lon) {
          const majorCity = majorCities[cityKey]
          const latDiff = Math.abs(result.lat - majorCity.lat)
          const lonDiff = Math.abs(result.lon - majorCity.lon)
          if (latDiff < 0.5 && lonDiff < 0.5) {
            score += majorCity.boost // Huge boost for exact match
          }
        }
      }

      // EXACT COUNTRY MATCH: "France" when searching "France"
      if (countryName === queryLower || countryName === countryQuery) {
        score += 1000
      }

      // CITY STARTS WITH: "Paris" when searching "Par"
      if (cityName.startsWith(cityQuery)) {
        score += 800
        // Bonus for exact start match
        if (cityName === cityQuery) {
          score += 300
        }
      }

      // COUNTRY STARTS WITH
      if (countryName.startsWith(cityQuery) || countryName.startsWith(countryQuery)) {
        score += 400
      }

      // CITY CONTAINS: "Paris" when searching "aris"
      if (cityName.includes(cityQuery)) {
        score += 300
      }

      // COUNTRY CONTAINS
      if (countryName.includes(cityQuery) || countryName.includes(countryQuery)) {
        score += 150
      }

      // FULL NAME MATCH: "Paris France" when searching "paris france"
      if (fullName.includes(queryLower)) {
        score += 250
      }

      // WORD BOUNDARY MATCH: "New York" when searching "new"
      const cityWords = cityName.split(/\s+/)
      if (cityWords.some(word => word.startsWith(cityQuery))) {
        score += 200
      }

      // IMPORTANCE/QUALITY BOOSTS
      // Nominatim importance (0-1 scale)
      if (result.importance) {
        score += result.importance * 100
      }

      // Population boost (larger cities get slight boost)
      if (result.population) {
        score += Math.min(Math.log10(result.population || 1) * 10, 50)
      }

      // Capital city boost
      if (result.is_capital || result.capital || result.type === 'administrative') {
        score += 30
      }

      // Data source quality (Nominatim is more accurate)
      if (result._source === 'nominatim') {
        score += 20
      } else if (result._source === 'opentripmap') {
        score += 15
      } else if (result._source === 'local') {
        score += 10
      }

      // Popularity/visit count boost
      if (result.popularity) {
        score += Math.min(result.popularity / 10, 40)
      }
      if (result.visit_count) {
        score += Math.min(result.visit_count / 20, 25)
      }

      // TRAVEL DESTINATION BOOST: Prioritize actual travel destinations
      if (isTravelDestination(result)) {
        score += getTravelBoost(result)
      } else {
        // Penalty for non-travel destinations (random places)
        score -= 500 // Heavy penalty to push them down
      }

      // MAJOR CITY BOOST: Prefer well-known major cities when there are duplicates
      // This ensures "New York City" (40.7128, -74.006) ranks above small towns named "New York"
      const majorCities = {
        'new york': {
          lat: 40.7128,
          lon: -74.006,
          boost: 1000,
          countryMatch: ['united states', 'usa', 'us'],
        },
        paris: { lat: 48.8566, lon: 2.3522, boost: 1000, countryMatch: ['france'] },
        london: {
          lat: 51.5074,
          lon: -0.1278,
          boost: 1000,
          countryMatch: ['united kingdom', 'uk', 'england'],
        },
        tokyo: { lat: 35.6762, lon: 139.6503, boost: 1000, countryMatch: ['japan'] },
        'los angeles': {
          lat: 34.0522,
          lon: -118.2437,
          boost: 1000,
          countryMatch: ['united states', 'usa', 'us'],
        },
        chicago: {
          lat: 41.8781,
          lon: -87.6298,
          boost: 1000,
          countryMatch: ['united states', 'usa', 'us'],
        },
        miami: {
          lat: 25.7617,
          lon: -80.1918,
          boost: 1000,
          countryMatch: ['united states', 'usa', 'us'],
        },
        'san francisco': {
          lat: 37.7749,
          lon: -122.4194,
          boost: 1000,
          countryMatch: ['united states', 'usa', 'us'],
        },
        dubai: {
          lat: 25.2048,
          lon: 55.2708,
          boost: 1000,
          countryMatch: ['united arab emirates', 'uae'],
        },
        sydney: {
          lat: -33.8688,
          lon: 151.2093,
          boost: 1000,
          countryMatch: ['australia'],
        },
      }

      const cityKey = cityName.toLowerCase()
      if (majorCities[cityKey] && result.lat && result.lon) {
        const majorCity = majorCities[cityKey]
        // Check if coordinates are close to the major city (within ~1 degree)
        const latDiff = Math.abs(result.lat - majorCity.lat)
        const lonDiff = Math.abs(result.lon - majorCity.lon)
        if (latDiff < 1 && lonDiff < 1) {
          // Additional boost if country matches
          const countryLower = countryName.toLowerCase()
          const countryMatches = majorCity.countryMatch.some(
            match => countryLower.includes(match) || match.includes(countryLower)
          )
          if (countryMatches) {
            score += majorCity.boost + 200 // Extra boost for country match
          } else {
            score += majorCity.boost
          }
        }
      }

      // Penalty for missing coordinates
      if (!result.lat || !result.lon) {
        score -= 50
      }

      // Penalty for missing country
      if (!countryName) {
        score -= 30
      }

      return {
        ...result,
        _relevanceScore: Math.max(0, score), // Ensure non-negative
      }
    })
    .sort((a, b) => {
      // Primary sort: relevance score (descending)
      if (b._relevanceScore !== a._relevanceScore) {
        return b._relevanceScore - a._relevanceScore
      }

      // Secondary sort: importance (if available)
      if (b.importance !== a.importance) {
        return (b.importance || 0) - (a.importance || 0)
      }

      // Tertiary sort: alphabetically by city name
      const nameA = (a.city_name || a.name || '').toLowerCase()
      const nameB = (b.city_name || b.name || '').toLowerCase()
      return nameA.localeCompare(nameB)
    })
    .map(({ _relevanceScore, ...result }) => result) // Remove score from final result
}

/**
 * Merge and deduplicate results from multiple sources
 * @param {Array} localResults - Results from local cache
 * @param {Array} remoteResults - Results from API
 * @returns {Array} Merged and deduplicated results
 */
function mergeResults(localResults, remoteResults) {
  const seen = new Set()
  const merged = []

  // Helper to create unique key
  const getKey = item => {
    const city = (item.city_name || item.name || '').toLowerCase()
    const country = (item.country || '').toLowerCase()
    return `${city}_${country}`
  }

  // Add local results first (they're usually more complete)
  localResults.forEach(item => {
    const key = getKey(item)
    if (!seen.has(key)) {
      seen.add(key)
      merged.push(item)
    }
  })

  // Add remote results that aren't duplicates
  remoteResults.forEach(item => {
    const key = getKey(item)
    if (!seen.has(key)) {
      seen.add(key)
      merged.push(item)
    } else {
      // Merge data if we have more info from remote
      const existingIndex = merged.findIndex(m => getKey(m) === key)
      if (existingIndex >= 0) {
        merged[existingIndex] = {
          ...merged[existingIndex],
          ...item,
          // Prefer local data but add remote data if missing
          lat: merged[existingIndex].lat || item.lat,
          lon: merged[existingIndex].lon || item.lon,
        }
      }
    }
  })

  return merged
}

module.exports = {
  rankResults,
  mergeResults,
}
