/**
 * Unsplash Image Service
 * Free API for fetching destination images
 *
 * Get your free API key: https://unsplash.com/developers
 * Free tier: 50 requests/hour (more than enough for our use case)
 */

const axios = require('axios')

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || ''
const UNSPLASH_API_URL = 'https://api.unsplash.com'

// In-memory cache for API responses (prevents duplicate requests)
const imageCache = new Map()
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24 hours

// Rate limiting: 50 requests/hour (free tier)
let requestCount = 0
let requestWindowStart = Date.now()
const RATE_LIMIT = 50 // requests per hour
const RATE_WINDOW = 60 * 60 * 1000 // 1 hour

/**
 * Check rate limit
 */
function checkRateLimit() {
  const now = Date.now()

  // Reset window if hour has passed
  if (now - requestWindowStart > RATE_WINDOW) {
    requestCount = 0
    requestWindowStart = now
  }

  // Check if we've exceeded rate limit
  if (requestCount >= RATE_LIMIT) {
    const timeUntilReset = RATE_WINDOW - (now - requestWindowStart)
    console.warn(
      `[UnsplashService] Rate limit reached. Resets in ${Math.ceil(timeUntilReset / 1000 / 60)} minutes`
    )
    return false
  }

  return true
}

/**
 * Search for images by destination name (with caching and rate limiting)
 * @param {string} query - Destination name (e.g., "Paris", "New York")
 * @param {Object} options - Additional options
 * @returns {Promise<string|null>} Image URL or null
 */
async function searchDestinationImage(query, _options = {}) {
  try {
    if (!query) return null

    // Clean up the query - extract city name if it's "City, Country" format
    const cityName = query.split(',')[0].trim()
    const cacheKey = `unsplash_${cityName.toLowerCase()}`

    // Check in-memory cache first
    const cached = imageCache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.url
    }

    // If no API key, use Unsplash Source (free, no key needed)
    if (!UNSPLASH_ACCESS_KEY) {
      const encodedQuery = encodeURIComponent(cityName.toLowerCase())
      const fallbackUrl = `https://source.unsplash.com/800x600/?${encodedQuery},travel,city`

      // Cache the fallback URL
      imageCache.set(cacheKey, {
        url: fallbackUrl,
        timestamp: Date.now(),
      })

      return fallbackUrl
    }

    // Check rate limit
    if (!checkRateLimit()) {
      // Return cached value if available, otherwise fallback
      if (cached) {
        return cached.url
      }
      const encodedQuery = encodeURIComponent(cityName.toLowerCase())
      return `https://source.unsplash.com/800x600/?${encodedQuery},travel,city`
    }

    // Increment request count
    requestCount++

    // Add "travel" or "city" to improve results
    const searchQuery = `${cityName} travel city`

    // Use official Unsplash API (better results)
    const response = await axios.get(`${UNSPLASH_API_URL}/search/photos`, {
      params: {
        query: searchQuery,
        per_page: 1,
        orientation: 'landscape',
        content_filter: 'high',
      },
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
      },
      timeout: 5000,
    })

    if (response.data && response.data.results && response.data.results.length > 0) {
      const photo = response.data.results[0]
      const imageUrl = `${photo.urls.raw}&w=800&h=600&fit=crop&q=80`

      // Cache the result
      imageCache.set(cacheKey, {
        url: imageUrl,
        timestamp: Date.now(),
      })

      return imageUrl
    }

    return null
  } catch (error) {
    // Silently fail and return fallback
    console.warn('[UnsplashService] Error fetching image:', error.message)

    // Fallback to Unsplash Source
    const cityName = query.split(',')[0].trim()
    const encodedQuery = encodeURIComponent(cityName.toLowerCase())
    const fallbackUrl = `https://source.unsplash.com/800x600/?${encodedQuery},travel,city`

    // Cache the fallback
    const cacheKey = `unsplash_${cityName.toLowerCase()}`
    imageCache.set(cacheKey, {
      url: fallbackUrl,
      timestamp: Date.now(),
    })

    return fallbackUrl
  }
}

/**
 * Get multiple destination images (for batch processing)
 * @param {Array<string>} destinations - Array of destination names
 * @returns {Promise<Object>} Map of destination -> image URL
 */
async function getDestinationImages(destinations) {
  const results = {}

  // Process in parallel (but respect rate limits)
  const promises = destinations.map(async destination => {
    const imageUrl = await searchDestinationImage(destination)
    if (imageUrl) {
      results[destination] = imageUrl
    }
    // Small delay to respect rate limits (50 req/hour = ~1 req per 72 seconds)
    await new Promise(resolve => setTimeout(resolve, 100))
  })

  await Promise.all(promises)
  return results
}

module.exports = {
  searchDestinationImage,
  getDestinationImages,
}
