/**
 * Image API Client
 * Fetches destination images from backend with caching
 */

import { API_BASE_URL } from '../utils/apiConfig'
import { getCachedData, setCachedData } from '../utils/cacheUtils'

/**
 * Get image URL for a destination (with caching)
 * @param {string} destination - Destination name (e.g., "Paris, France")
 * @param {Object} options - Options { forceRefresh: boolean }
 * @returns {Promise<string|null>} Image URL or null
 */
export async function getDestinationImage(destination, options = {}) {
  try {
    if (!destination) return null

    const { forceRefresh = false } = options
    const cacheKey = `image_${destination.toLowerCase().trim()}`

    // Check cache first (unless force refresh)
    if (!forceRefresh) {
      const cached = await getCachedData(cacheKey, 'images')
      if (cached && cached.imageUrl) {
        return cached.imageUrl
      }
    }

    // Fetch from API
    const response = await fetch(
      `${API_BASE_URL}/images/destination/${encodeURIComponent(destination)}`
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    const imageUrl = data.success ? data.imageUrl : null

    // Cache the result
    if (imageUrl) {
      await setCachedData(cacheKey, { imageUrl, destination }, 'images')
    }

    return imageUrl
  } catch (error) {
    console.warn('[ImageAPI] Error fetching destination image:', error)

    // Try to return cached data even if expired (offline support)
    if (!options.forceRefresh) {
      const cacheKey = `image_${destination.toLowerCase().trim()}`
      const cached = await getCachedData(cacheKey, 'images')
      if (cached && cached.imageUrl) {
        return cached.imageUrl
      }
    }

    return null
  }
}

/**
 * Get images for multiple destinations
 * @param {Array<string>} destinations - Array of destination names
 * @returns {Promise<Object>} Map of destination -> image URL
 */
export async function getDestinationImages(destinations) {
  try {
    if (!Array.isArray(destinations) || destinations.length === 0) {
      return {}
    }

    const response = await fetch(`${API_BASE_URL}/images/destinations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ destinations }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.success ? data.images : {}
  } catch (error) {
    console.warn('[ImageAPI] Error fetching destination images:', error)
    return {}
  }
}
