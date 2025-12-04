/**
 * Travel Destinations Utility
 * Prioritizes actual travel destinations (cities with airports, popular tourist destinations)
 * Filters out random places and administrative areas
 */

// Major travel destinations with airports (IATA codes)
const MAJOR_TRAVEL_DESTINATIONS = {
  // North America
  'new york': { iata: 'NYC', airports: ['JFK', 'LGA', 'EWR'], boost: 1000 },
  'los angeles': { iata: 'LAX', airports: ['LAX'], boost: 1000 },
  chicago: { iata: 'CHI', airports: ['ORD', 'MDW'], boost: 1000 },
  miami: { iata: 'MIA', airports: ['MIA', 'FLL'], boost: 1000 },
  'san francisco': { iata: 'SFO', airports: ['SFO', 'OAK', 'SJC'], boost: 1000 },
  'las vegas': { iata: 'LAS', airports: ['LAS'], boost: 900 },
  toronto: { iata: 'YYZ', airports: ['YYZ', 'YTZ'], boost: 1000 },
  vancouver: { iata: 'YVR', airports: ['YVR'], boost: 900 },
  'mexico city': { iata: 'MEX', airports: ['MEX'], boost: 1000 },

  // Europe
  paris: { iata: 'PAR', airports: ['CDG', 'ORY'], boost: 1000 },
  london: { iata: 'LON', airports: ['LHR', 'LGW', 'STN'], boost: 1000 },
  rome: { iata: 'ROM', airports: ['FCO', 'CIA'], boost: 1000 },
  barcelona: { iata: 'BCN', airports: ['BCN'], boost: 900 },
  madrid: { iata: 'MAD', airports: ['MAD'], boost: 900 },
  amsterdam: { iata: 'AMS', airports: ['AMS'], boost: 900 },
  berlin: { iata: 'BER', airports: ['BER', 'TXL'], boost: 900 },
  munich: { iata: 'MUC', airports: ['MUC'], boost: 800 },
  vienna: { iata: 'VIE', airports: ['VIE'], boost: 800 },
  prague: { iata: 'PRG', airports: ['PRG'], boost: 800 },
  istanbul: { iata: 'IST', airports: ['IST', 'SAW'], boost: 1000 },
  dublin: { iata: 'DUB', airports: ['DUB'], boost: 800 },
  lisbon: { iata: 'LIS', airports: ['LIS'], boost: 800 },
  athens: { iata: 'ATH', airports: ['ATH'], boost: 800 },

  // Asia
  tokyo: { iata: 'TYO', airports: ['NRT', 'HND'], boost: 1000 },
  seoul: { iata: 'SEL', airports: ['ICN', 'GMP'], boost: 1000 },
  singapore: { iata: 'SIN', airports: ['SIN'], boost: 1000 },
  'hong kong': { iata: 'HKG', airports: ['HKG'], boost: 1000 },
  bangkok: { iata: 'BKK', airports: ['BKK', 'DMK'], boost: 1000 },
  dubai: { iata: 'DXB', airports: ['DXB', 'DWC'], boost: 1000 },
  'abu dhabi': { iata: 'AUH', airports: ['AUH'], boost: 900 },
  mumbai: { iata: 'BOM', airports: ['BOM'], boost: 900 },
  delhi: { iata: 'DEL', airports: ['DEL'], boost: 900 },
  beijing: { iata: 'PEK', airports: ['PEK', 'PKX'], boost: 1000 },
  shanghai: { iata: 'SHA', airports: ['PVG', 'SHA'], boost: 1000 },
  sydney: { iata: 'SYD', airports: ['SYD'], boost: 1000 },
  melbourne: { iata: 'MEL', airports: ['MEL'], boost: 900 },

  // Middle East & Africa
  doha: { iata: 'DOH', airports: ['DOH'], boost: 900 },
  riyadh: { iata: 'RUH', airports: ['RUH'], boost: 800 },
  johannesburg: { iata: 'JNB', airports: ['JNB'], boost: 800 },
  cairo: { iata: 'CAI', airports: ['CAI'], boost: 900 },
  casablanca: { iata: 'CMN', airports: ['CMN'], boost: 800 },

  // South America
  'sao paulo': { iata: 'SAO', airports: ['GRU', 'CGH'], boost: 1000 },
  'rio de janeiro': { iata: 'RIO', airports: ['GIG', 'SDU'], boost: 900 },
  'buenos aires': { iata: 'BUE', airports: ['EZE', 'AEP'], boost: 900 },
  lima: { iata: 'LIM', airports: ['LIM'], boost: 800 },
  bogota: { iata: 'BOG', airports: ['BOG'], boost: 800 },
  santiago: { iata: 'SCL', airports: ['SCL'], boost: 800 },
}

// Types that indicate travel destinations (cities, towns with tourism)
const TRAVEL_DESTINATION_TYPES = [
  'city',
  'town',
  'administrative',
  'tourism',
  'airport',
  'resort',
  'beach',
  'island',
]

// Types to filter out (not travel destinations)
const NON_TRAVEL_TYPES = [
  'village',
  'hamlet',
  'locality',
  'suburb',
  'neighborhood',
  'county',
  'state',
  'region',
  'province',
]

/**
 * Check if a destination is a major travel destination
 * @param {string} cityName - City name
 * @returns {Object|null} Travel destination info or null
 */
function getTravelDestinationInfo(cityName) {
  if (!cityName) return null
  const cityKey = cityName.toLowerCase().trim()
  return MAJOR_TRAVEL_DESTINATIONS[cityKey] || null
}

/**
 * Check if a result is a travel destination (not a random place)
 * @param {Object} result - Search result
 * @returns {boolean} True if it's a travel destination
 */
function isTravelDestination(result) {
  const type = (result.type || '').toLowerCase()
  const cityName = (result.city_name || result.name || '').toLowerCase()

  // Check if it's a known travel destination
  if (getTravelDestinationInfo(cityName)) {
    return true
  }

  // Check if type indicates travel destination
  if (TRAVEL_DESTINATION_TYPES.some(t => type.includes(t))) {
    return true
  }

  // Filter out non-travel types
  if (NON_TRAVEL_TYPES.some(t => type.includes(t))) {
    return false
  }

  // If it has country and coordinates, likely a travel destination
  if (result.country && result.lat && result.lon) {
    return true
  }

  return false
}

/**
 * Get travel boost score for a destination
 * @param {Object} result - Search result
 * @returns {number} Boost score
 */
function getTravelBoost(result) {
  const cityName = (result.city_name || result.name || '').toLowerCase()
  const travelInfo = getTravelDestinationInfo(cityName)

  if (travelInfo) {
    return travelInfo.boost
  }

  // Small boost for cities with airports (indicated by type or name)
  const type = (result.type || '').toLowerCase()
  if (type.includes('airport') || cityName.includes('airport')) {
    return 200
  }

  // Boost for capital cities
  if (result.is_capital || result.capital) {
    return 150
  }

  // Boost for cities (vs towns/villages)
  if (type.includes('city') || type === 'administrative') {
    return 100
  }

  return 0
}

module.exports = {
  MAJOR_TRAVEL_DESTINATIONS,
  getTravelDestinationInfo,
  isTravelDestination,
  getTravelBoost,
}
