const fs = require('fs')
const path = require('path')

/**
 * Load cities from JSON file
 * @returns {Array} Array of city objects
 */
function loadCities() {
  try {
    const citiesPath = path.join(__dirname, '../data/cities.json')
    if (fs.existsSync(citiesPath)) {
      const citiesData = fs.readFileSync(citiesPath, 'utf8')
      return JSON.parse(citiesData)
    }
    console.warn('Cities JSON file not found, using empty array')
    return []
  } catch (error) {
    console.error('Error loading cities:', error)
    return []
  }
}

/**
 * Search cities in local cache
 * @param {string} query - Search query
 * @param {number} limit - Maximum results to return
 * @returns {Array} Filtered cities
 */
function searchLocalCities(query, limit = 50) {
  const cities = loadCities()
  if (!query || query.length < 2) {
    return []
  }

  const queryLower = query.toLowerCase().trim()

  // Exact match first, then starts with, then contains
  const exactMatches = []
  const startsWithMatches = []
  const containsMatches = []

  cities.forEach(city => {
    const cityName = (city.name || '').toLowerCase()
    const countryName = (city.country || '').toLowerCase()
    const searchText = `${cityName} ${countryName}`

    if (cityName === queryLower || countryName === queryLower) {
      exactMatches.push(city)
    } else if (cityName.startsWith(queryLower) || countryName.startsWith(queryLower)) {
      startsWithMatches.push(city)
    } else if (searchText.includes(queryLower)) {
      containsMatches.push(city)
    }
  })

  // Combine and limit results
  const results = [...exactMatches, ...startsWithMatches, ...containsMatches]
  return results.slice(0, limit)
}

module.exports = {
  loadCities,
  searchLocalCities,
}
