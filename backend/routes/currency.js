const express = require('express')

const router = express.Router()
const currencyController = require('../controllers/currencyController')

/**
 * @route   GET /api/currency/rate
 * @desc    Get exchange rate between two currencies
 * @access  Public
 * @query   from, to (currency codes)
 */
router.get('/rate', currencyController.getExchangeRate)

/**
 * @route   GET /api/currency/convert
 * @desc    Convert amount from one currency to another
 * @access  Public
 * @query   amount, from, to (currency codes)
 */
router.get('/convert', currencyController.convertCurrency)

/**
 * @route   GET /api/currency/rates
 * @desc    Get all exchange rates for a base currency
 * @access  Public
 * @query   base (optional, default: 'USD')
 */
router.get('/rates', currencyController.getAllRates)

/**
 * @route   GET /api/currency/country
 * @desc    Get currency information for a country
 * @access  Public
 * @query   code (country code, e.g., 'US', 'GB')
 */
router.get('/country', currencyController.getCurrencyByCountry)

module.exports = router
