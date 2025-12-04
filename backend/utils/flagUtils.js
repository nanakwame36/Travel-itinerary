/**
 * Get country flag emoji from country code or name
 * @param {string} countryCode - ISO 3166-1 alpha-2 country code (e.g., 'US', 'FR')
 * @param {string} countryName - Country name as fallback
 * @returns {string} Flag emoji
 */
function getCountryFlag(countryCode, countryName = '') {
  // Map of common country names to codes
  const countryNameToCode = {
    'united states': 'US',
    'united kingdom': 'GB',
    'united arab emirates': 'AE',
    'south korea': 'KR',
    'north korea': 'KP',
    russia: 'RU',
    'south africa': 'ZA',
    'new zealand': 'NZ',
    'sri lanka': 'LK',
    'czech republic': 'CZ',
    vietnam: 'VN',
    philippines: 'PH',
    netherlands: 'NL',
    switzerland: 'CH',
    austria: 'AT',
    belgium: 'BE',
    denmark: 'DK',
    norway: 'NO',
    sweden: 'SE',
    finland: 'FI',
    poland: 'PL',
    portugal: 'PT',
    spain: 'ES',
    italy: 'IT',
    greece: 'GR',
    turkey: 'TR',
    israel: 'IL',
    'saudi arabia': 'SA',
    'united states of america': 'US',
    uk: 'GB',
    usa: 'US',
    uae: 'AE',
  }

  // Try to get code from country name if code not provided
  if (!countryCode && countryName) {
    const nameLower = countryName.toLowerCase()
    countryCode = countryNameToCode[nameLower] || getCodeFromName(nameLower)
  }

  if (!countryCode || countryCode.length !== 2) {
    return '🌍' // Default globe emoji
  }

  // Convert country code to flag emoji
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0))

  return String.fromCodePoint(...codePoints)
}

/**
 * Try to extract country code from country name
 * @param {string} countryName - Country name
 * @returns {string|null} Country code or null
 */
function getCodeFromName(countryName) {
  // Common patterns
  const patterns = {
    'united states': 'US',
    'united kingdom': 'GB',
    'united arab emirates': 'AE',
    'south korea': 'KR',
    'north korea': 'KP',
    'south africa': 'ZA',
    'new zealand': 'NZ',
  }

  const nameLower = countryName.toLowerCase()
  for (const [pattern, code] of Object.entries(patterns)) {
    if (nameLower.includes(pattern)) {
      return code
    }
  }

  // Try first two letters if name is short
  if (countryName.length >= 2) {
    return countryName.substring(0, 2).toUpperCase()
  }

  return null
}

/**
 * Get country code from country name (comprehensive map)
 * @param {string} countryName - Country name
 * @returns {string|null} Country code
 */
function getCountryCode(countryName) {
  if (!countryName) return null

  const countryMap = {
    // Major countries
    france: 'FR',
    germany: 'DE',
    spain: 'ES',
    italy: 'IT',
    'united kingdom': 'GB',
    uk: 'GB',
    'united states': 'US',
    usa: 'US',
    'united states of america': 'US',
    canada: 'CA',
    australia: 'AU',
    japan: 'JP',
    china: 'CN',
    india: 'IN',
    brazil: 'BR',
    mexico: 'MX',
    russia: 'RU',
    'south korea': 'KR',
    'north korea': 'KP',
    thailand: 'TH',
    indonesia: 'ID',
    philippines: 'PH',
    vietnam: 'VN',
    singapore: 'SG',
    malaysia: 'MY',
    // Middle East
    'united arab emirates': 'AE',
    uae: 'AE',
    'saudi arabia': 'SA',
    israel: 'IL',
    turkey: 'TR',
    egypt: 'EG',
    jordan: 'JO',
    lebanon: 'LB',
    qatar: 'QA',
    kuwait: 'KW',
    bahrain: 'BH',
    oman: 'OM',
    // Africa
    ghana: 'GH',
    kenya: 'KE',
    'south africa': 'ZA',
    nigeria: 'NG',
    morocco: 'MA',
    tunisia: 'TN',
    algeria: 'DZ',
    ethiopia: 'ET',
    uganda: 'UG',
    tanzania: 'TZ',
    senegal: 'SN',
    'ivory coast': 'CI',
    "cote d'ivoire": 'CI',
    cameroon: 'CM',
    angola: 'AO',
    mozambique: 'MZ',
    madagascar: 'MG',
    mauritius: 'MU',
    seychelles: 'SC',
    rwanda: 'RW',
    botswana: 'BW',
    zimbabwe: 'ZW',
    zambia: 'ZM',
    // Europe
    netherlands: 'NL',
    belgium: 'BE',
    switzerland: 'CH',
    austria: 'AT',
    sweden: 'SE',
    norway: 'NO',
    denmark: 'DK',
    finland: 'FI',
    poland: 'PL',
    portugal: 'PT',
    greece: 'GR',
    'czech republic': 'CZ',
    romania: 'RO',
    hungary: 'HU',
    ireland: 'IE',
    // Asia Pacific
    'new zealand': 'NZ',
    'sri lanka': 'LK',
    bangladesh: 'BD',
    pakistan: 'PK',
    afghanistan: 'AF',
    nepal: 'NP',
    myanmar: 'MM',
    cambodia: 'KH',
    laos: 'LA',
    mongolia: 'MN',
    // South America
    argentina: 'AR',
    chile: 'CL',
    peru: 'PE',
    colombia: 'CO',
    venezuela: 'VE',
    ecuador: 'EC',
    bolivia: 'BO',
    paraguay: 'PY',
    uruguay: 'UY',
  }

  const nameLower = countryName.toLowerCase().trim()

  // Direct match
  if (countryMap[nameLower]) {
    return countryMap[nameLower]
  }

  // Partial match (contains)
  for (const [key, code] of Object.entries(countryMap)) {
    if (nameLower.includes(key) || key.includes(nameLower)) {
      return code
    }
  }

  return null
}

module.exports = {
  getCountryFlag,
  getCountryCode,
  getCodeFromName,
}
