const currencyService = require('../services/currencyService')

/**
 * Get exchange rate between two currencies
 * GET /api/currency/rate?from=USD&to=EUR
 */
async function getExchangeRate(req, res) {
  try {
    const { from, to } = req.query

    if (!from || !to) {
      return res.status(400).json({
        error: 'From and to currency codes are required',
      })
    }

    const fromUpper = from.toUpperCase()
    const toUpper = to.toUpperCase()

    if (fromUpper === toUpper) {
      return res.json({
        from: fromUpper,
        to: toUpper,
        rate: 1.0,
        lastUpdated: new Date().toISOString(),
        source: 'same-currency',
      })
    }

    const rate = await currencyService.getExchangeRate(fromUpper, toUpper)

    if (!rate) {
      return res.status(404).json({
        error: 'Exchange rate not found',
      })
    }

    res.json(rate)
  } catch (error) {
    console.error('Currency rate controller error:', error)
    res.status(500).json({
      error: 'Failed to fetch exchange rate',
      message: error.message,
    })
  }
}

/**
 * Convert amount from one currency to another
 * GET /api/currency/convert?amount=100&from=USD&to=EUR
 */
async function convertCurrency(req, res) {
  try {
    const { amount, from, to } = req.query

    if (!amount || !from || !to) {
      return res.status(400).json({
        error: 'Amount, from, and to currency codes are required',
      })
    }

    const amountNum = parseFloat(amount)
    if (isNaN(amountNum) || amountNum < 0) {
      return res.status(400).json({
        error: 'Invalid amount',
      })
    }

    const fromUpper = from.toUpperCase()
    const toUpper = to.toUpperCase()

    const result = await currencyService.convertCurrency(amountNum, fromUpper, toUpper)

    if (!result) {
      return res.status(404).json({
        error: 'Currency conversion failed',
      })
    }

    res.json(result)
  } catch (error) {
    console.error('Currency convert controller error:', error)
    res.status(500).json({
      error: 'Failed to convert currency',
      message: error.message,
    })
  }
}

/**
 * Get all exchange rates for a base currency
 * GET /api/currency/rates?base=USD
 */
async function getAllRates(req, res) {
  try {
    const { base = 'USD' } = req.query
    const baseUpper = base.toUpperCase()

    const rates = await currencyService.getAllRates(baseUpper)

    if (!rates) {
      return res.status(404).json({
        error: 'Exchange rates not found',
      })
    }

    res.json(rates)
  } catch (error) {
    console.error('Currency rates controller error:', error)
    res.status(500).json({
      error: 'Failed to fetch exchange rates',
      message: error.message,
    })
  }
}

/**
 * Get currency information for a country
 * GET /api/currency/country?code=US
 */
async function getCurrencyByCountry(req, res) {
  try {
    const { code } = req.query

    if (!code) {
      return res.status(400).json({
        error: 'Country code is required',
      })
    }

    const currencyInfo = currencyService.getCurrencyByCountry(code)

    res.json(currencyInfo)
  } catch (error) {
    console.error('Currency country controller error:', error)
    res.status(500).json({
      error: 'Failed to get currency information',
      message: error.message,
    })
  }
}

module.exports = {
  getExchangeRate,
  convertCurrency,
  getAllRates,
  getCurrencyByCountry,
}
