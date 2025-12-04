const eventbriteService = require('./eventbriteService')
const googlePlacesService = require('./googlePlacesService')
const openTripMapService = require('./openTripMapService')
const weatherService = require('./weatherService')
const yelpService = require('./yelpService')

/**
 * Get automated suggestions and help for a destination
 * Provides: activities, best time to visit, travel tips, similar destinations
 */
class DestinationSuggestionsService {
  /**
   * Get comprehensive destination suggestions
   * @param {string} destination - Destination name
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @param {string} country - Country name
   * @returns {Promise<Object>} Suggestions object
   */
  async getDestinationSuggestions(destination, lat, lon, country = '') {
    try {
      const [activities, bestTime, tips, similar] = await Promise.allSettled([
        this.getActivitySuggestions(lat, lon),
        this.getBestTimeToVisit(lat, lon, country),
        this.getTravelTips(destination, country),
        this.getSimilarDestinations(destination, country),
      ])

      return {
        destination,
        country,
        coordinates: { lat, lon },
        activities: activities.status === 'fulfilled' ? activities.value : [],
        bestTimeToVisit: bestTime.status === 'fulfilled' ? bestTime.value : null,
        travelTips: tips.status === 'fulfilled' ? tips.value : [],
        similarDestinations: similar.status === 'fulfilled' ? similar.value : [],
        generatedAt: new Date().toISOString(),
      }
    } catch (error) {
      console.error('Error getting destination suggestions:', error)
      return this.getDefaultSuggestions(destination, country)
    }
  }

  /**
   * Get activity suggestions based on POIs, filtered by trip type
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @param {string} tripType - Trip type: 'leisure', 'business', 'adventure', 'romantic'
   */
  async getActivitySuggestions(lat, lon, tripType = 'leisure') {
    try {
      console.log(
        `[DestinationSuggestionsService] Fetching activities for trip type: ${tripType}`
      )

      // Fetch from multiple sources in parallel
      // Use larger radius for rural areas (10km instead of 5km)
      const [googlePlaces, yelpBusinesses, eventbriteEvents, openTripMapPOIs] =
        await Promise.allSettled([
          googlePlacesService.searchNearby(lat, lon, tripType, 10000),
          yelpService.searchBusinesses(lat, lon, tripType, 10000), // Increased radius for rural areas
          eventbriteService.searchEvents(lat, lon, tripType, 100), // Increased radius for events
          this.getOpenTripMapActivities(lat, lon, tripType), // Fallback
        ])

      // Combine results from all sources
      const allActivities = []

      // Add Google Places results (highest quality)
      if (googlePlaces.status === 'fulfilled' && googlePlaces.value) {
        const googleActivities = googlePlaces.value.map(place => ({
          name: place.name,
          category: place.category,
          description: place.description || place.address || '',
          rating: place.rating,
          reviewCount: place.reviewCount,
          image: place.image,
          website: place.website,
          priceLevel: place.priceLevel,
          reviews: place.reviews || [],
          source: 'google_places',
        }))
        allActivities.push(...googleActivities)
        console.log(
          `[DestinationSuggestionsService] Added ${googleActivities.length} Google Places activities`
        )
      }

      // Add Yelp results (great for restaurants)
      if (
        yelpBusinesses.status === 'fulfilled' &&
        yelpBusinesses.value &&
        yelpBusinesses.value.length > 0
      ) {
        console.log(
          `[DestinationSuggestionsService] ✅ Yelp returned ${yelpBusinesses.value.length} businesses`
        )
        const yelpActivities = yelpBusinesses.value.map(business => ({
          name: business.name,
          category: business.category,
          description: business.description || business.address || '',
          rating: business.rating,
          reviewCount: business.reviewCount,
          image: business.image,
          website: business.website,
          price: business.price,
          source: 'yelp',
        }))
        allActivities.push(...yelpActivities)
        console.log(
          `[DestinationSuggestionsService] Added ${yelpActivities.length} Yelp businesses with source: yelp`
        )
      } else if (yelpBusinesses.status === 'rejected') {
        console.error(
          '[DestinationSuggestionsService] ❌ Yelp API failed:',
          yelpBusinesses.reason?.message
        )
      } else {
        console.warn(
          '[DestinationSuggestionsService] ⚠️  Yelp returned no data (status:',
          yelpBusinesses.status,
          ', value:',
          yelpBusinesses.value?.length || 0,
          ')'
        )
      }

      // Add Eventbrite events (upcoming experiences)
      if (
        eventbriteEvents.status === 'fulfilled' &&
        eventbriteEvents.value &&
        eventbriteEvents.value.length > 0
      ) {
        console.log(
          `[DestinationSuggestionsService] ✅ Eventbrite returned ${eventbriteEvents.value.length} events`
        )
        const eventActivities = eventbriteEvents.value.map(event => ({
          name: event.name,
          category: event.category,
          description: event.description || event.venue || '',
          image: event.image,
          bookingUrl: event.bookingUrl,
          startDate: event.startDate,
          price: event.price,
          source: 'eventbrite',
        }))
        allActivities.push(...eventActivities)
        console.log(
          `[DestinationSuggestionsService] Added ${eventActivities.length} Eventbrite events with source: eventbrite`
        )
      } else if (eventbriteEvents.status === 'rejected') {
        console.error(
          '[DestinationSuggestionsService] ❌ Eventbrite API failed:',
          eventbriteEvents.reason?.message
        )
      } else {
        console.warn(
          '[DestinationSuggestionsService] ⚠️  Eventbrite returned no data (status:',
          eventbriteEvents.status,
          ', value:',
          eventbriteEvents.value?.length || 0,
          ')'
        )
      }

      // Add OpenTripMap as fallback (if other sources failed)
      if (openTripMapPOIs.status === 'fulfilled' && openTripMapPOIs.value) {
        allActivities.push(...openTripMapPOIs.value)
        console.log(
          `[DestinationSuggestionsService] Added ${openTripMapPOIs.value.length} OpenTripMap POIs`
        )
      }

      // If no activities found, return defaults
      if (allActivities.length === 0) {
        console.warn(
          `[DestinationSuggestionsService] No activities found for ${tripType} at ${lat}, ${lon}`
        )
        console.warn(
          '[DestinationSuggestionsService] This might be a rural area with limited Yelp/Google Places data'
        )
        console.warn('[DestinationSuggestionsService] Returning default activities')
        return this.getDefaultActivities()
      }

      // Filter and prioritize activities based on trip type (STRICT filtering)
      const filtered = this.filterActivitiesByTripType(allActivities, tripType)

      console.log(
        `[DestinationSuggestionsService] After filtering for ${tripType}: ${filtered.length} activities`
      )
      console.log(
        `[DestinationSuggestionsService] Activity categories:`,
        filtered.map(a => a.category)
      )

      // Remove duplicates by name
      const uniqueActivities = this.deduplicateActivities(filtered)

      // Sort by rating (if available) and prioritize by source quality and trip type
      const sorted = uniqueActivities.sort((a, b) => {
        // Filter out activities with 0 rating (likely poor quality) - but keep if no rating at all
        const aRating = a.rating || 0
        const bRating = b.rating || 0
        if (aRating === 0 && a.rating !== undefined && bRating > 0) return 1
        if (bRating === 0 && b.rating !== undefined && aRating > 0) return -1

        // Get priority map for this trip type
        const priorityMap = {
          leisure: {
            Sightseeing: 10,
            Dining: 8,
            Shopping: 7,
            Entertainment: 6,
            Nature: 5,
            Culture: 6,
            Tours: 7,
          },
          business: {
            Hotels: 10, // Highest priority for business trips
            Dining: 9,
            Sightseeing: 5,
            Shopping: 4,
            Entertainment: 1, // Lowest priority for business
          },
          adventure: {
            Nature: 10,
            Sports: 9,
            Tours: 8,
            Outdoor: 7,
            Entertainment: 3,
          },
          romantic: {
            Dining: 10,
            Wellness: 9,
            Nature: 8,
            Entertainment: 7,
            Sightseeing: 6,
            Tours: 5,
          },
        }
        const priorities = priorityMap[tripType] || priorityMap.leisure
        const aCategoryPriority = priorities[a.category] || 0
        const bCategoryPriority = priorities[b.category] || 0

        // First, prioritize by category (e.g., Hotels > Dining > Entertainment for business)
        if (aCategoryPriority !== bCategoryPriority) {
          return bCategoryPriority - aCategoryPriority
        }

        // Then prioritize by source quality
        const sourcePriority = {
          google_places: 3,
          yelp: 2,
          eventbrite: 2,
          opentripmap: 1,
        }
        const aPriority = sourcePriority[a.source] || 0
        const bPriority = sourcePriority[b.source] || 0

        if (aPriority !== bPriority) return bPriority - aPriority

        // Finally, sort by rating (already calculated above)
        return bRating - aRating
      })

      // Filter out activities with 0 rating (poor quality) before grouping
      const qualityFiltered = sorted.filter(activity => {
        // Keep activities with no rating (undefined/null) or rating > 0
        // Filter out activities with explicit 0 rating (number or string)
        const rating = activity.rating
        if (rating === 0 || rating === '0' || rating === null) {
          console.log(
            `[DestinationSuggestionsService] Filtering out 0-rated activity: ${activity.name} (rating: ${rating})`
          )
          return false
        }
        // Keep if rating is undefined (no rating) or > 0
        return rating === undefined || rating > 0
      })

      console.log(
        `[DestinationSuggestionsService] After filtering 0-rated: ${qualityFiltered.length} activities (was ${sorted.length})`
      )

      // Group by category and return top activities
      const grouped = {}
      qualityFiltered.forEach(activity => {
        if (!grouped[activity.category]) {
          grouped[activity.category] = []
        }
        grouped[activity.category].push(activity)
      })

      const suggestions = []
      // Get priority map to sort categories correctly
      const priorityMap = {
        leisure: {
          Sightseeing: 10,
          Dining: 8,
          Shopping: 7,
          Entertainment: 6,
          Nature: 5,
          Culture: 6,
          Tours: 7,
        },
        business: {
          Hotels: 10, // Highest priority for business trips
          Dining: 9,
          Sightseeing: 5,
          Shopping: 4,
          Entertainment: 1, // Lowest priority for business
        },
        adventure: {
          Nature: 10,
          Sports: 9,
          Tours: 8,
          Outdoor: 7,
          Entertainment: 3,
        },
        romantic: {
          Dining: 10,
          Wellness: 9,
          Nature: 8,
          Entertainment: 7,
          Sightseeing: 6,
          Tours: 5,
        },
      }
      const priorities = priorityMap[tripType] || priorityMap.leisure

      // Sort categories by priority, then add activities
      const sortedCategories = Object.keys(grouped).sort((a, b) => {
        return (priorities[b] || 0) - (priorities[a] || 0)
      })

      sortedCategories.forEach(category => {
        suggestions.push(...grouped[category].slice(0, 3))
      })

      const finalSuggestions = suggestions.slice(0, 12)
      console.log(
        `[DestinationSuggestionsService] Returning ${finalSuggestions.length} activities`
      )
      console.log(
        `[DestinationSuggestionsService] Activity sources:`,
        finalSuggestions.map(a => ({
          name: a.name,
          source: a.source,
          category: a.category,
          rating: a.rating,
        }))
      )
      console.log(
        `[DestinationSuggestionsService] Final order:`,
        finalSuggestions.map(
          a => `${a.category} - ${a.name} (${a.rating || 'no rating'})`
        )
      )
      return finalSuggestions
    } catch (error) {
      console.error('Error getting activity suggestions:', error)
      return this.getDefaultActivities()
    }
  }

  /**
   * Get activities from OpenTripMap (fallback)
   */
  async getOpenTripMapActivities(lat, lon, tripType) {
    try {
      const categoryMap = {
        leisure: ['tourism', 'restaurant', 'entertainment', 'accommodation', 'shopping'],
        business: ['tourism', 'restaurant', 'accommodation'],
        adventure: ['tourism', 'natural', 'sport', 'entertainment'],
        romantic: ['restaurant', 'tourism', 'entertainment', 'natural'],
      }

      const categories = categoryMap[tripType] || categoryMap.leisure
      const allActivities = []

      for (const category of categories.slice(0, 3)) {
        try {
          const pois = await openTripMapService.getPOIs(lat, lon, category)
          const topPois = pois.slice(0, 3).map(poi => ({
            name: poi.name,
            category: this.mapCategoryToActivity(category),
            description: poi.description || poi.name || `${category} in the area`,
            rating: null,
            image: null,
            source: 'opentripmap',
          }))
          allActivities.push(...topPois)
        } catch (error) {
          console.warn(`Failed to get ${category} POIs:`, error.message)
        }
      }

      return allActivities
    } catch (error) {
      console.error('Error getting OpenTripMap activities:', error)
      return []
    }
  }

  /**
   * Remove duplicate activities by name
   */
  deduplicateActivities(activities) {
    const seen = new Set()
    return activities.filter(activity => {
      const key = activity.name.toLowerCase().trim()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  /**
   * Get best time to visit based on weather patterns
   */
  async getBestTimeToVisit(lat, lon, _country) {
    try {
      // Get current weather to understand climate
      const weather = await weatherService.getCurrentWeather(lat, lon)

      if (!weather) {
        return {
          season: 'Year-round',
          months: 'All months',
          reason: 'Pleasant weather throughout the year',
          temperature: 'Moderate',
        }
      }

      // Determine best time based on temperature and conditions
      // Temperature data available but not used in current logic
      const isTropical = Math.abs(lat) < 23.5
      const isNorthern = lat > 0

      if (isTropical) {
        return {
          season: 'Dry Season',
          months: isNorthern ? 'November - April' : 'May - October',
          reason: 'Less rainfall, more comfortable for outdoor activities',
          temperature: 'Warm to Hot',
        }
      }

      // For temperate climates
      const bestMonths = isNorthern ? 'May - September' : 'November - March'

      return {
        season: 'Spring/Summer' + (isNorthern ? '' : ' (Southern Hemisphere)'),
        months: bestMonths,
        reason: 'Mild temperatures, ideal for sightseeing',
        temperature: '15-25°C',
      }
    } catch (error) {
      console.error('Error getting best time to visit:', error)
      return {
        season: 'Year-round',
        months: 'All months',
        reason: 'Generally pleasant weather',
        temperature: 'Varies',
      }
    }
  }

  /**
   * Get travel tips for destination
   */
  async getTravelTips(destination, country) {
    const tips = [
      {
        category: 'Planning',
        tip: `Research ${destination} weather patterns before booking`,
        priority: 'high',
      },
      {
        category: 'Budget',
        tip: 'Book accommodations and flights in advance for better rates',
        priority: 'medium',
      },
      {
        category: 'Culture',
        tip: `Learn basic phrases in the local language of ${country}`,
        priority: 'medium',
      },
      {
        category: 'Safety',
        tip: 'Keep copies of important documents (passport, insurance)',
        priority: 'high',
      },
      {
        category: 'Transportation',
        tip: 'Download offline maps before arriving',
        priority: 'medium',
      },
      {
        category: 'Food',
        tip: `Try local cuisine - ${destination} has unique flavors to explore`,
        priority: 'low',
      },
    ]

    // Add country-specific tips
    if (country) {
      const countryTips = this.getCountrySpecificTips(country)
      tips.push(...countryTips)
    }

    return tips.slice(0, 8) // Return top 8 tips
  }

  /**
   * Get similar destinations
   */
  async getSimilarDestinations(destination, country) {
    // This would ideally use ML or similarity algorithms
    // For now, return destinations from same region/country
    const similarDestinations = [
      {
        name: 'Similar City 1',
        country: country || 'Same Region',
        reason: 'Similar culture and attractions',
        image: null,
      },
      {
        name: 'Similar City 2',
        country: country || 'Same Region',
        reason: 'Comparable climate and activities',
        image: null,
      },
    ]

    // TODO: Implement actual similarity algorithm
    // Could use: same country, similar climate, similar POI types, etc.

    return similarDestinations
  }

  /**
   * Filter and prioritize activities based on trip type
   * STRICT FILTERING: Only show activities that make sense for the trip type
   */
  /**
   * Filter and prioritize activities based on trip type (STRICT filtering)
   * Only show activities that make sense for the trip type
   */
  filterActivitiesByTripType(activities, tripType) {
    // Define allowed categories for each trip type (STRICT - no restaurants for adventure!)
    const allowedCategories = {
      leisure: [
        'Sightseeing',
        'Dining',
        'Shopping',
        'Entertainment',
        'Nature',
        'Culture',
        'Tours',
      ],
      business: ['Dining', 'Hotels', 'Sightseeing', 'Entertainment', 'Shopping'],
      adventure: ['Nature', 'Sports', 'Tours', 'Outdoor', 'Entertainment'], // NO Dining!
      romantic: ['Dining', 'Nature', 'Entertainment', 'Wellness', 'Sightseeing', 'Tours'],
    }

    const allowed = allowedCategories[tripType] || allowedCategories.leisure

    // STRICT FILTER: Only keep activities with allowed categories
    const filtered = activities.filter(activity => {
      const category = activity.category || 'Activity'
      return allowed.includes(category)
    })

    return filtered // Sorting is now done in getActivitySuggestions using getPriorityMapForTripType
  }

  /**
   * Get priority map for trip type (used for sorting)
   */
  getPriorityMapForTripType(tripType) {
    const priorityMap = {
      leisure: {
        Sightseeing: 10,
        Dining: 8,
        Shopping: 7,
        Entertainment: 6,
        Nature: 5,
        Culture: 6,
        Tours: 7,
      },
      business: {
        Hotels: 10, // Highest priority for business trips
        Dining: 9,
        Sightseeing: 5,
        Shopping: 4,
        Entertainment: 1, // Lowest priority for business
      },
      adventure: {
        Nature: 10,
        Sports: 9,
        Tours: 8,
        Outdoor: 9,
        Entertainment: 5,
      },
      romantic: {
        Dining: 10,
        Nature: 9,
        Entertainment: 7,
        Wellness: 8,
        Sightseeing: 6,
        Tours: 7,
      },
    }

    return priorityMap[tripType] || priorityMap.leisure
  }

  /**
   * Map POI category to activity type
   */
  mapCategoryToActivity(category) {
    const mapping = {
      tourism: 'Sightseeing',
      restaurant: 'Dining',
      entertainment: 'Entertainment',
      accommodation: 'Hotels',
      natural: 'Nature',
      cultural: 'Culture',
      sport: 'Sports',
      shopping: 'Shopping',
    }
    return mapping[category] || 'Activity'
  }

  /**
   * Get default activities if POI fetch fails
   */
  getDefaultActivities() {
    return [
      {
        name: 'Explore Local Attractions',
        category: 'Sightseeing',
        description: 'Visit popular landmarks and cultural sites',
      },
      {
        name: 'Try Local Cuisine',
        category: 'Dining',
        description: 'Experience authentic local food',
      },
      {
        name: 'Visit Museums',
        category: 'Culture',
        description: 'Learn about local history and culture',
      },
    ]
  }

  /**
   * Get country-specific travel tips
   */
  getCountrySpecificTips(country) {
    const countryLower = country.toLowerCase()
    const tips = []

    if (countryLower.includes('france')) {
      tips.push({
        category: 'Culture',
        tip: 'Learn basic French greetings - locals appreciate the effort',
        priority: 'medium',
      })
    }

    if (countryLower.includes('japan')) {
      tips.push({
        category: 'Etiquette',
        tip: 'Remove shoes when entering homes and some restaurants',
        priority: 'high',
      })
    }

    if (countryLower.includes('uae') || countryLower.includes('dubai')) {
      tips.push({
        category: 'Culture',
        tip: 'Dress modestly in public areas, especially during Ramadan',
        priority: 'high',
      })
    }

    return tips
  }

  /**
   * Get default suggestions if all else fails
   */
  getDefaultSuggestions(destination, country) {
    return {
      destination,
      country,
      activities: this.getDefaultActivities(),
      bestTimeToVisit: {
        season: 'Year-round',
        months: 'All months',
        reason: 'Generally pleasant weather',
      },
      travelTips: [
        {
          category: 'General',
          tip: `Plan your trip to ${destination} in advance`,
          priority: 'high',
        },
      ],
      similarDestinations: [],
    }
  }

  /**
   * Get quick suggestions (lightweight version)
   */
  async getQuickSuggestions(destination, lat, lon, tripType = 'leisure') {
    console.log('[DestinationSuggestionsService] getQuickSuggestions called with:', {
      destination,
      lat,
      lon,
      tripType,
    })

    try {
      const activities = await this.getActivitySuggestions(lat, lon, tripType)
      const bestTime = await this.getBestTimeToVisit(lat, lon)

      const result = {
        destination,
        tripType, // Include trip type in response
        topActivities: activities.slice(0, 5),
        bestTimeToVisit: bestTime,
      }

      console.log('[DestinationSuggestionsService] Returning result:', {
        destination: result.destination,
        tripType: result.tripType,
        activitiesCount: result.topActivities.length,
        activitySources: result.topActivities.map(a => ({
          name: a.name,
          source: a.source || 'unknown',
          rating: a.rating,
        })),
      })

      return result
    } catch (error) {
      console.error(
        '[DestinationSuggestionsService] Error getting quick suggestions:',
        error
      )
      const fallbackResult = {
        destination,
        tripType,
        topActivities: this.getDefaultActivities().slice(0, 3),
        bestTimeToVisit: { season: 'Year-round', months: 'All months' },
      }
      console.log(
        '[DestinationSuggestionsService] Returning fallback result:',
        fallbackResult
      )
      return fallbackResult
    }
  }
}

module.exports = new DestinationSuggestionsService()
