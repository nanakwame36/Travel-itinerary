const axios = require('axios')

const EXCHANGERATE_API_KEY = process.env.EXCHANGERATE_API_KEY || ''
// const EXCHANGERATE_BASE_URL = 'https://v6.exchangerate-api.com/v6' // Unused

/**
 * Get exchange rate between two currencies
 * @param {string} from - Base currency code (e.g., 'USD')
 * @param {string} to - Target currency code (e.g., 'EUR')
 * @returns {Promise<Object|null>} Exchange rate data
 */
async function getExchangeRate(from, to) {
  try {
    // If API key is provided, use the API
    if (EXCHANGERATE_API_KEY) {
      const response = await axios.get(`${EXCHANGERATE_API_KEY}/pair/${from}/${to}`, {
        timeout: 5000,
      })

      if (response.data && response.data.conversion_rate) {
        return {
          from,
          to,
          rate: response.data.conversion_rate,
          lastUpdated: response.data.time_last_update_utc || new Date().toISOString(),
          source: 'exchangerate-api',
        }
      }
    }

    // Fallback: Use free endpoint (no key required, but limited)
    try {
      const response = await axios.get(
        `https://api.exchangerate-api.com/v4/latest/${from}`,
        {
          timeout: 5000,
        }
      )

      if (response.data && response.data.rates && response.data.rates[to]) {
        return {
          from,
          to,
          rate: response.data.rates[to],
          lastUpdated: response.data.date || new Date().toISOString(),
          source: 'exchangerate-api-free',
        }
      }
    } catch (freeError) {
      console.warn('Free exchangerate-api failed, using mock data:', freeError.message)
    }

    // Return mock data if all APIs fail
    return getMockExchangeRate(from, to)
  } catch (error) {
    console.error('Currency getExchangeRate error:', error.message)
    return getMockExchangeRate(from, to)
  }
}

/**
 * Convert amount from one currency to another
 * @param {number} amount - Amount to convert
 * @param {string} from - Base currency code
 * @param {string} to - Target currency code
 * @returns {Promise<Object|null>} Conversion result
 */
async function convertCurrency(amount, from, to) {
  try {
    const rateData = await getExchangeRate(from, to)

    if (rateData && rateData.rate) {
      return {
        amount,
        from,
        to,
        convertedAmount: (amount * rateData.rate).toFixed(2),
        rate: rateData.rate,
        lastUpdated: rateData.lastUpdated,
        source: rateData.source,
      }
    }

    return null
  } catch (error) {
    console.error('Currency convertCurrency error:', error.message)
    return null
  }
}

/**
 * Get all available exchange rates for a base currency
 * @param {string} base - Base currency code (e.g., 'USD')
 * @returns {Promise<Object|null>} All exchange rates
 */
async function getAllRates(base = 'USD') {
  try {
    // Use free endpoint
    const response = await axios.get(
      `https://api.exchangerate-api.com/v4/latest/${base}`,
      {
        timeout: 5000,
      }
    )

    if (response.data && response.data.rates) {
      return {
        base,
        rates: response.data.rates,
        lastUpdated: response.data.date || new Date().toISOString(),
        source: 'exchangerate-api-free',
      }
    }

    return null
  } catch (error) {
    console.error('Currency getAllRates error:', error.message)
    return getMockAllRates(base)
  }
}

/**
 * Get currency info for a country
 * @param {string} countryCode - ISO country code (e.g., 'US', 'GB')
 * @returns {Object} Currency information
 */
function getCurrencyByCountry(countryCode) {
  // Common country to currency mappings
  const countryCurrencyMap = {
    US: 'USD',
    GB: 'GBP',
    CA: 'CAD',
    AU: 'AUD',
    NZ: 'NZD',
    JP: 'JPY',
    CN: 'CNY',
    IN: 'INR',
    KR: 'KRW',
    SG: 'SGD',
    HK: 'HKD',
    MY: 'MYR',
    TH: 'THB',
    ID: 'IDR',
    PH: 'PHP',
    VN: 'VND',
    TW: 'TWD',
    AE: 'AED',
    SA: 'SAR',
    IL: 'ILS',
    TR: 'TRY',
    ZA: 'ZAR',
    EG: 'EGP',
    NG: 'NGN',
    KE: 'KES',
    GH: 'GHS',
    MA: 'MAD',
    DZ: 'DZD',
    TN: 'TND',
    SN: 'XOF',
    CI: 'XOF',
    CM: 'XAF',
    CD: 'CDF',
    ET: 'ETB',
    TZ: 'TZS',
    UG: 'UGX',
    RW: 'RWF',
    MW: 'MWK',
    ZM: 'ZMW',
    BW: 'BWP',
    MZ: 'MZN',
    AO: 'AOA',
    NA: 'NAD',
    SZ: 'SZL',
    LS: 'LSL',
    EU: 'EUR',
    DE: 'EUR',
    FR: 'EUR',
    IT: 'EUR',
    ES: 'EUR',
    NL: 'EUR',
    BE: 'EUR',
    AT: 'EUR',
    PT: 'EUR',
    GR: 'EUR',
    IE: 'EUR',
    FI: 'EUR',
    LU: 'EUR',
    DK: 'DKK',
    SE: 'SEK',
    NO: 'NOK',
    IS: 'ISK',
    CH: 'CHF',
    PL: 'PLN',
    CZ: 'CZK',
    HU: 'HUF',
    RO: 'RON',
    BG: 'BGN',
    HR: 'HRK',
    RS: 'RSD',
    BA: 'BAM',
    MK: 'MKD',
    AL: 'ALL',
    ME: 'EUR',
    XK: 'EUR',
    BR: 'BRL',
    AR: 'ARS',
    CL: 'CLP',
    CO: 'COP',
    PE: 'PEN',
    MX: 'MXN',
    CR: 'CRC',
    PA: 'PAB',
    GT: 'GTQ',
    HN: 'HNL',
    SV: 'SVC',
    NI: 'NIO',
    DO: 'DOP',
    CU: 'CUP',
    JM: 'JMD',
    TT: 'TTD',
    BB: 'BBD',
    BS: 'BSD',
    BZ: 'BZD',
    GY: 'GYD',
    SR: 'SRD',
    UY: 'UYU',
    PY: 'PYG',
    BO: 'BOB',
    EC: 'USD',
    VE: 'VES',
    GF: 'EUR',
    FK: 'FKP',
    GS: 'GBP',
    PN: 'NZD',
    RU: 'RUB',
    UA: 'UAH',
    BY: 'BYN',
    MD: 'MDL',
    GE: 'GEL',
    AM: 'AMD',
    AZ: 'AZN',
    KZ: 'KZT',
    UZ: 'UZS',
    TM: 'TMT',
    TJ: 'TJS',
    KG: 'KGS',
    MN: 'MNT',
    KP: 'KPW',
    MM: 'MMK',
    LA: 'LAK',
    KH: 'KHR',
    BN: 'BND',
    TL: 'USD',
    PG: 'PGK',
    FJ: 'FJD',
    NC: 'XPF',
    PF: 'XPF',
    WS: 'WST',
    TO: 'TOP',
    TV: 'AUD',
    KI: 'AUD',
    NR: 'AUD',
    PW: 'USD',
    FM: 'USD',
    MH: 'USD',
    SB: 'SBD',
    VU: 'VUV',
  }

  const currency = countryCurrencyMap[countryCode?.toUpperCase()] || 'USD'

  return {
    countryCode: countryCode?.toUpperCase(),
    currency,
    symbol: getCurrencySymbol(currency),
  }
}

/**
 * Get currency symbol
 * @param {string} currencyCode - Currency code
 * @returns {string} Currency symbol
 */
function getCurrencySymbol(currencyCode) {
  const symbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    JPY: '¥',
    CNY: '¥',
    INR: '₹',
    KRW: '₩',
    AUD: 'A$',
    CAD: 'C$',
    NZD: 'NZ$',
    CHF: 'CHF',
    SEK: 'kr',
    NOK: 'kr',
    DKK: 'kr',
    PLN: 'zł',
    CZK: 'Kč',
    HUF: 'Ft',
    RON: 'lei',
    BGN: 'лв',
    HRK: 'kn',
    RUB: '₽',
    TRY: '₺',
    BRL: 'R$',
    MXN: '$',
    ZAR: 'R',
    AED: 'د.إ',
    SAR: '﷼',
    ILS: '₪',
    EGP: '£',
    NGN: '₦',
    GHS: '₵',
    KES: 'KSh',
    TZS: 'TSh',
    UGX: 'USh',
    ETB: 'Br',
    XAF: 'FCFA',
    XOF: 'CFA',
    XPF: 'F',
  }

  return symbols[currencyCode] || currencyCode
}

/**
 * Mock exchange rate for development/testing
 */
function getMockExchangeRate(from, to) {
  // Common exchange rates (approximate, for development only)
  const mockRates = {
    'USD-EUR': 0.85,
    'USD-GBP': 0.73,
    'USD-JPY': 110,
    'USD-CAD': 1.25,
    'USD-AUD': 1.35,
    'USD-CNY': 6.5,
    'USD-INR': 75,
    'USD-BRL': 5.2,
    'EUR-USD': 1.18,
    'EUR-GBP': 0.86,
    'GBP-USD': 1.37,
    'GBP-EUR': 1.16,
    'USD-GHS': 6.0,
    'USD-NGN': 410,
    'USD-KES': 110,
    'USD-ZAR': 15,
    'USD-EGP': 31,
    'USD-AED': 3.67,
    'USD-SAR': 3.75,
  }

  const key = `${from}-${to}`
  const reverseKey = `${to}-${from}`

  let rate = mockRates[key]
  if (!rate && mockRates[reverseKey]) {
    rate = 1 / mockRates[reverseKey]
  }

  // Default to 1.0 if no mock rate found
  rate = rate || 1.0

  return {
    from,
    to,
    rate,
    lastUpdated: new Date().toISOString(),
    source: 'mock',
    isMock: true,
  }
}

/**
 * Mock all rates for development/testing
 */
function getMockAllRates(base) {
  const commonCurrencies = [
    'USD',
    'EUR',
    'GBP',
    'JPY',
    'CAD',
    'AUD',
    'CNY',
    'INR',
    'BRL',
    'MXN',
  ]
  const rates = {}

  commonCurrencies.forEach(curr => {
    if (curr !== base) {
      const mockRate = getMockExchangeRate(base, curr)
      rates[curr] = mockRate.rate
    }
  })

  return {
    base,
    rates,
    lastUpdated: new Date().toISOString(),
    source: 'mock',
    isMock: true,
  }
}

module.exports = {
  getExchangeRate,
  convertCurrency,
  getAllRates,
  getCurrencyByCountry,
  getCurrencySymbol,
}
