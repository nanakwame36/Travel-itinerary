const axios = require('axios')

const YELP_API_KEY = process.env.YELP_API_KEY || ''
const YELP_BASE_URL = 'https://api.yelp.com/v3'

/**
 * Yelp Fusion API Service
 * Provides restaurant and activity recommendations with reviews and ratings
 */
class YelpService {
  /**
   * Search businesses near a location
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @param {string} tripType - Trip type: 'leisure', 'business', 'adventure', 'romantic'
   * @param {number} radius - Search radius in meters (default 5000 = 5km)
   * @returns {Promise<Array>} Array of businesses with rich data
   */
  async searchBusinesses(lat, lon, tripType = 'leisure', radius = 10000) {
    try {
      if (!YELP_API_KEY) {
        console.warn(
          '[YelpService] ❌ Yelp API key not configured - returning empty array'
        )
        console.warn('[YelpService] Check your .env file for YELP_API_KEY')
        return []
      }
      console.log(
        `[YelpService] ✅ API key found, searching businesses for ${tripType} at lat:${lat}, lon:${lon}`
      )

      // Map trip type to Yelp categories (STRICT - no restaurants for adventure!)
      // For leisure, mix restaurants with other activities for variety
      const categoryMap = {
        leisure: ['tours', 'museums', 'attractions', 'amusementparks', 'restaurants'], // Tours/museums first for variety
        business: ['hotels', 'hotelstravel', 'restaurants', 'cafes', 'food', 'bars'], // Hotels first for business!
        adventure: ['outdoorgear', 'hiking', 'sports', 'tours', 'active', 'parks'], // NO restaurants!
        romantic: ['restaurants', 'wine_bars', 'romantic', 'spas', 'beautysvc'],
      }

      const categories = categoryMap[tripType] || categoryMap.leisure
      const allBusinesses = []

      // Search for each category (search more categories for leisure and business to get variety)
      const maxCategories = tripType === 'leisure' || tripType === 'business' ? 3 : 2 // Get more variety
      for (const category of categories.slice(0, maxCategories)) {
        try {
          const businesses = await this.searchByCategory(lat, lon, category, radius)
          allBusinesses.push(...businesses)
        } catch (error) {
          console.warn(`Yelp search failed for category ${category}:`, error.message)
        }
      }

      // Remove duplicates and sort by rating
      const uniqueBusinesses = this.deduplicateBusinesses(allBusinesses)

      // Filter out null categories (taxis, transportation, etc.)
      const filteredBusinesses = uniqueBusinesses.filter(b => b.category !== null)

      // Log categories for debugging
      const categoryCounts = {}
      filteredBusinesses.forEach(b => {
        categoryCounts[b.category] = (categoryCounts[b.category] || 0) + 1
      })
      console.log(`[YelpService] Business categories:`, categoryCounts)

      const result = filteredBusinesses
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 10) // Return top 10
      console.log(`[YelpService] Found ${result.length} businesses (after filtering)`)
      return result
    } catch (error) {
      console.error('[YelpService] ❌ searchBusinesses error:', error.message)
      if (error.response) {
        console.error('[YelpService] Response status:', error.response.status)
        console.error(
          '[YelpService] Response data:',
          JSON.stringify(error.response.data, null, 2)
        )
      }
      return []
    }
  }

  /**
   * Search businesses by category
   */
  async searchByCategory(lat, lon, category, radius) {
    try {
      const response = await axios.get(`${YELP_BASE_URL}/businesses/search`, {
        params: {
          latitude: lat,
          longitude: lon,
          radius: Math.min(radius, 40000), // Yelp max is 40000m
          categories: category,
          sort_by: 'rating',
          limit: 10,
        },
        headers: {
          Authorization: `Bearer ${YELP_API_KEY}`,
        },
        timeout: 5000,
      })

      if (response.data && response.data.businesses) {
        return response.data.businesses
          .map(business => {
            const yelpCategories = business.categories || []
            const mappedCategory = this.mapYelpCategoryToCategory(yelpCategories)

            // Skip if category is null (filtered out - taxis, transportation, etc.)
            if (mappedCategory === null) {
              return null
            }

            // Debug logging for first 2 businesses to see what Yelp returns
            const businessIndex = response.data.businesses.indexOf(business)
            if (businessIndex < 2) {
              console.log(
                `[YelpService] Business ${businessIndex + 1}: "${business.name}"`
              )
              console.log(
                `[YelpService]   Yelp categories:`,
                yelpCategories.map(c => `${c.alias || 'N/A'} (${c.title || 'N/A'})`)
              )
              console.log(`[YelpService]   Mapped to: ${mappedCategory}`)
            }

            return {
              id: business.id,
              name: business.name,
              rating: business.rating,
              reviewCount: business.review_count || 0,
              category: mappedCategory,
              description: yelpCategories.map(c => c.title).join(', ') || '',
              image: business.image_url || null,
              address: business.location?.display_address?.join(', ') || '',
              website: business.url || null,
              price: business.price || null,
              phone: business.display_phone || null,
              reviews: [], // Yelp requires separate API call for reviews
              source: 'yelp',
              _yelpCategories: yelpCategories.map(c => ({
                alias: c.alias,
                title: c.title,
              })), // For debugging
            }
          })
          .filter(b => b !== null) // Remove null entries (filtered out)
      }

      return []
    } catch (error) {
      console.error('[YelpService] ❌ searchByCategory error:', error.message)
      if (error.response) {
        console.error('[YelpService] Response status:', error.response.status)
        console.error(
          '[YelpService] Response data:',
          JSON.stringify(error.response.data, null, 2)
        )
      }
      return []
    }
  }

  /**
   * Map Yelp categories to activity categories
   * Check primary category first, then check all categories
   */
  mapYelpCategoryToCategory(categories) {
    if (!categories || categories.length === 0) return 'Activity'

    // Get primary category (first one) and all aliases
    const primaryCategory = categories[0]
    const primaryAlias = primaryCategory?.alias?.toLowerCase() || ''
    const primaryTitle = primaryCategory?.title?.toLowerCase() || ''
    const allCategories = categories
      .map(c => `${c.alias || ''} ${c.title || ''}`)
      .join(' ')
      .toLowerCase()

    // Check for Hotels FIRST (important for business trips!)
    if (
      primaryAlias.includes('hotels') ||
      primaryTitle.includes('hotel') ||
      primaryAlias.includes('hotelstravel') ||
      allCategories.includes('hotel') ||
      allCategories.includes('lodging') ||
      allCategories.includes('accommodation')
    ) {
      return 'Hotels'
    }

    // Check for Dining/Restaurants SECOND (very common, check early!)
    // Check both primary and all categories for food-related terms
    const foodKeywords = [
      'restaurant',
      'food',
      'cafe',
      'dining',
      'eatery',
      'bistro',
      'mexican',
      'italian',
      'chinese',
      'japanese',
      'breakfast',
      'brunch',
      'lunch',
      'dinner',
      'burger',
      'pizza',
      'bar',
      'pub',
      'tavern',
      'grill',
      'steakhouse',
      'seafood',
      'beer_and_wine',
      'wine',
      'spirits',
    ]
    const hasFoodKeyword = foodKeywords.some(
      keyword =>
        primaryAlias.includes(keyword) ||
        primaryTitle.includes(keyword) ||
        allCategories.includes(keyword)
    )
    if (hasFoodKeyword) {
      return 'Dining'
    }

    // Check primary category first for more accurate mapping
    if (
      primaryAlias.includes('museums') ||
      primaryTitle.includes('museum') ||
      primaryAlias.includes('arts') ||
      primaryTitle.includes('art')
    )
      return 'Culture'
    if (
      primaryAlias.includes('tours') ||
      primaryTitle.includes('tour') ||
      primaryAlias.includes('attractions')
    )
      return 'Tours'
    if (primaryAlias.includes('amusementparks') || primaryTitle.includes('amusement'))
      return 'Entertainment'
    if (
      primaryAlias.includes('parks') ||
      primaryTitle.includes('park') ||
      primaryAlias.includes('hiking')
    )
      return 'Nature'
    if (
      primaryAlias.includes('sports') ||
      primaryTitle.includes('sport') ||
      primaryAlias.includes('active') ||
      primaryAlias.includes('fitness')
    )
      return 'Sports'
    if (primaryAlias.includes('outdoorgear') || primaryTitle.includes('outdoor'))
      return 'Outdoor'
    if (primaryAlias.includes('shopping') || primaryTitle.includes('shopping'))
      return 'Shopping'
    if (
      primaryAlias.includes('spas') ||
      primaryTitle.includes('spa') ||
      primaryAlias.includes('beautysvc')
    )
      return 'Wellness'

    // Filter out non-relevant categories (taxis, etc.)
    if (
      primaryAlias.includes('taxi') ||
      primaryAlias.includes('transportation') ||
      primaryAlias.includes('airport')
    ) {
      return null // Filter these out
    }
    if (allCategories.includes('museum') || allCategories.includes('art'))
      return 'Culture'
    if (
      allCategories.includes('park') ||
      allCategories.includes('outdoor') ||
      allCategories.includes('hiking')
    )
      return 'Nature'
    if (allCategories.includes('shopping') || allCategories.includes('store'))
      return 'Shopping'
    if (
      allCategories.includes('tour') ||
      allCategories.includes('activity') ||
      allCategories.includes('attractions')
    )
      return 'Tours'
    if (allCategories.includes('spa') || allCategories.includes('beauty'))
      return 'Wellness'
    if (
      allCategories.includes('sport') ||
      allCategories.includes('gym') ||
      allCategories.includes('active') ||
      allCategories.includes('fitness')
    )
      return 'Sports'
    if (allCategories.includes('outdoorgear') || allCategories.includes('adventure'))
      return 'Outdoor'

    return 'Entertainment'
  }

  /**
   * Remove duplicate businesses
   */
  deduplicateBusinesses(businesses) {
    const seen = new Set()
    return businesses.filter(business => {
      if (seen.has(business.id)) return false
      seen.add(business.id)
      return true
    })
  }
}

module.exports = new YelpService()
