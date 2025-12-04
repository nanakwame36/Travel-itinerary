/**
 * AI Itinerary Builder Service
 * Core engine for intelligent itinerary generation
 */

const aggregationService = require('./aggregationService')
const openTripMapService = require('./openTripMapService')
const weatherService = require('./weatherService')

/**
 * 1. TRIP INTAKE AGENT
 * Understands user requirements and preferences
 */
class TripIntakeAgent {
  /**
   * Process trip requirements
   * @param {Object} requirements - User trip requirements
   * @returns {Object} Processed trip data
   */
  processRequirements(requirements) {
    const {
      destination,
      startDate,
      endDate,
      groupSize = 1,
      interests = [],
      budget = 'medium',
      pace = 'moderate',
      preferences = {},
    } = requirements

    // Calculate duration
    const start = new Date(startDate)
    const end = new Date(endDate)
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1

    // Normalize interests
    const normalizedInterests = this.normalizeInterests(interests)

    // Determine budget level
    const budgetLevel = this.parseBudget(budget)

    // Determine pace
    const paceLevel = this.parsePace(pace)

    return {
      destination,
      startDate,
      endDate,
      duration,
      groupSize: parseInt(groupSize, 10) || 1,
      interests: normalizedInterests,
      budget: budgetLevel,
      pace: paceLevel,
      preferences,
      processedAt: new Date().toISOString(),
    }
  }

  normalizeInterests(interests) {
    const interestMap = {
      culture: ['museum', 'history', 'art', 'architecture', 'heritage'],
      nature: ['parks', 'hiking', 'outdoor', 'nature', 'wildlife'],
      food: ['restaurant', 'food', 'cuisine', 'dining', 'culinary'],
      nightlife: ['bars', 'clubs', 'nightlife', 'entertainment'],
      shopping: ['shopping', 'markets', 'malls', 'retail'],
      adventure: ['adventure', 'sports', 'activities', 'extreme'],
      relaxation: ['spa', 'beach', 'wellness', 'relaxation'],
      family: ['family', 'kids', 'children', 'family-friendly'],
    }

    const normalized = []
    interests.forEach(interest => {
      const lower = interest.toLowerCase()
      Object.keys(interestMap).forEach(key => {
        if (interestMap[key].some(term => lower.includes(term))) {
          if (!normalized.includes(key)) {
            normalized.push(key)
          }
        }
      })
    })

    return normalized.length > 0 ? normalized : ['culture', 'food'] // Default
  }

  parseBudget(budget) {
    const budgetMap = {
      low: { daily: 50, level: 1 },
      budget: { daily: 50, level: 1 },
      medium: { daily: 150, level: 2 },
      moderate: { daily: 150, level: 2 },
      high: { daily: 300, level: 3 },
      luxury: { daily: 500, level: 4 },
    }

    const lower = budget.toLowerCase()
    return budgetMap[lower] || budgetMap.medium
  }

  parsePace(pace) {
    const paceMap = {
      slow: { activitiesPerDay: 2, restTime: 120 },
      relaxed: { activitiesPerDay: 3, restTime: 90 },
      moderate: { activitiesPerDay: 4, restTime: 60 },
      fast: { activitiesPerDay: 6, restTime: 30 },
      packed: { activitiesPerDay: 8, restTime: 15 },
    }

    const lower = pace.toLowerCase()
    return paceMap[lower] || paceMap.moderate
  }
}

/**
 * 2. POI RANKING AGENT
 * Scores locations based on distance, popularity, and user preferences
 */
class POIRankingAgent {
  /**
   * Rank POIs based on multiple factors
   * @param {Array} pois - Array of POIs
   * @param {Object} context - Context (user interests, location, etc.)
   * @returns {Array} Ranked POIs with scores
   */
  rankPOIs(pois, context) {
    const { interests = [], destinationLat, destinationLon, budget } = context

    return pois
      .map(poi => {
        let score = 0

        // Base popularity score (if available)
        score += this.calculatePopularityScore(poi)

        // Interest match score
        score += this.calculateInterestScore(poi, interests)

        // Distance score (closer = better)
        if (destinationLat && destinationLon && poi.lat && poi.lon) {
          score += this.calculateDistanceScore(poi, destinationLat, destinationLon)
        }

        // Budget compatibility
        if (budget) {
          score += this.calculateBudgetScore(poi, budget)
        }

        // Category relevance
        score += this.calculateCategoryScore(poi)

        return {
          ...poi,
          score: Math.round(score * 100) / 100,
          ranking: 0, // Will be set after sorting
        }
      })
      .sort((a, b) => b.score - a.score)
      .map((poi, index) => ({
        ...poi,
        ranking: index + 1,
      }))
  }

  calculatePopularityScore(_poi) {
    // Base score from 0-30
    // If POI has rating or popularity data, use it
    // Otherwise, give base score
    return 15 // Default moderate popularity
  }

  calculateInterestScore(poi, interests) {
    // Score from 0-40 based on interest match
    if (!interests || interests.length === 0) return 20

    const poiCategory = (poi.category || '').toLowerCase()
    const poiName = (poi.name || '').toLowerCase()

    let matchScore = 0
    interests.forEach(interest => {
      const interestLower = interest.toLowerCase()
      if (poiCategory.includes(interestLower) || poiName.includes(interestLower)) {
        matchScore += 10
      }
    })

    return Math.min(matchScore, 40)
  }

  calculateDistanceScore(poi, centerLat, centerLon) {
    // Score from 0-20 (closer = higher score)
    const distance = this.calculateDistance(poi.lat, poi.lon, centerLat, centerLon)

    // Within 1km = 20 points
    // Within 5km = 15 points
    // Within 10km = 10 points
    // Beyond 10km = 5 points
    if (distance < 1) return 20
    if (distance < 5) return 15
    if (distance < 10) return 10
    return 5
  }

  calculateBudgetScore(_poi, _budget) {
    // Score from 0-10 based on budget compatibility
    // For now, assume all POIs are budget-compatible
    // Can be enhanced with actual price data
    return 5
  }

  calculateCategoryScore(poi) {
    // Score from 0-10 based on category importance
    const importantCategories = ['tourism', 'attraction', 'museum', 'monument']
    const category = (poi.category || '').toLowerCase()

    if (importantCategories.some(cat => category.includes(cat))) {
      return 10
    }
    return 5
  }

  calculateDistance(lat1, lon1, lat2, lon2) {
    // Haversine formula for distance in km
    const R = 6371 // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }
}

/**
 * 3. ROUTING ENGINE
 * Clusters activities by time of day and optimizes routes
 */
class RoutingEngine {
  /**
   * Cluster activities by time of day
   * @param {Array} activities - Array of activities
   * @param {Object} pace - Pace configuration
   * @returns {Object} Clustered activities by time slot
   */
  clusterActivities(activities, _pace) {
    const clusters = {
      morning: [],
      afternoon: [],
      evening: [],
      meals: [],
      nightlife: [],
    }

    activities.forEach(activity => {
      const category = (activity.category || '').toLowerCase()
      const time = activity.start_time || activity.time || '12:00'
      const hour = parseInt(time.split(':')[0], 10)

      // Categorize by time and type
      if (
        category.includes('restaurant') ||
        category.includes('food') ||
        category.includes('dining')
      ) {
        clusters.meals.push(activity)
      } else if (
        category.includes('bar') ||
        category.includes('club') ||
        category.includes('nightlife')
      ) {
        clusters.nightlife.push(activity)
      } else if (hour >= 6 && hour < 12) {
        clusters.morning.push(activity)
      } else if (hour >= 12 && hour < 17) {
        clusters.afternoon.push(activity)
      } else if (hour >= 17 && hour < 22) {
        clusters.evening.push(activity)
      } else {
        // Default to afternoon
        clusters.afternoon.push(activity)
      }
    })

    // Sort each cluster by time
    Object.keys(clusters).forEach(key => {
      clusters[key].sort((a, b) => {
        const timeA = a.start_time || a.time || '12:00'
        const timeB = b.start_time || b.time || '12:00'
        return timeA.localeCompare(timeB)
      })
    })

    return clusters
  }

  /**
   * Optimize route for a day
   * @param {Array} activities - Activities for the day
   * @param {Object} startLocation - Starting location (lat, lon)
   * @returns {Array} Optimized route
   */
  optimizeRoute(activities, startLocation) {
    if (!activities || activities.length === 0) return []

    // Simple optimization: sort by distance from start location
    const sorted = [...activities].sort((a, b) => {
      if (!a.lat || !b.lat || !startLocation.lat) return 0

      const distA = this.calculateDistance(
        startLocation.lat,
        startLocation.lon,
        a.lat,
        a.lon
      )
      const distB = this.calculateDistance(
        startLocation.lat,
        startLocation.lon,
        b.lat,
        b.lon
      )

      return distA - distB
    })

    return sorted
  }

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  /**
   * Calculate travel time between two points (in minutes)
   * @param {Object} point1 - {lat, lon}
   * @param {Object} point2 - {lat, lon}
   * @returns {number} Travel time in minutes
   */
  calculateTravelTime(point1, point2) {
    const distance = this.calculateDistance(
      point1.lat,
      point1.lon,
      point2.lat,
      point2.lon
    )
    // Assume average walking speed of 5 km/h
    const walkingSpeed = 5 // km/h
    const timeInHours = distance / walkingSpeed
    return Math.ceil(timeInHours * 60) // Convert to minutes
  }
}

/**
 * 4. ITINERARY BUILDER AGENT
 * Creates day-by-day timeline with all details
 */
class ItineraryBuilderAgent {
  constructor() {
    this.tripIntake = new TripIntakeAgent()
    this.poiRanking = new POIRankingAgent()
    this.routing = new RoutingEngine()
  }

  /**
   * Generate complete itinerary
   * @param {Object} requirements - Trip requirements
   * @returns {Promise<Object>} Complete itinerary
   */
  async generateItinerary(requirements) {
    try {
      // Step 1: Process trip requirements
      const tripData = this.tripIntake.processRequirements(requirements)

      // Step 2: Get destination details
      const destinationInfo = await this.getDestinationInfo(tripData.destination)

      if (!destinationInfo || !destinationInfo.coordinates) {
        throw new Error('Destination not found')
      }

      // Step 3: Fetch POIs
      const pois = await this.fetchPOIs(
        destinationInfo.coordinates.lat,
        destinationInfo.coordinates.lon,
        tripData.interests
      )

      // Step 4: Rank POIs
      const rankedPOIs = this.poiRanking.rankPOIs(pois, {
        interests: tripData.interests,
        destinationLat: destinationInfo.coordinates.lat,
        destinationLon: destinationInfo.coordinates.lon,
        budget: tripData.budget,
      })

      // Step 5: Get weather forecast
      const weather = await this.getWeatherForecast(
        destinationInfo.coordinates.lat,
        destinationInfo.coordinates.lon,
        tripData.startDate,
        tripData.duration
      )

      // Step 6: Build day-by-day itinerary
      const dailyItinerary = this.buildDailyItinerary(
        rankedPOIs,
        tripData,
        destinationInfo,
        weather
      )

      // Step 7: Add alternatives
      const alternatives = this.generateAlternatives(rankedPOIs, dailyItinerary)

      return {
        id: `itinerary_${Date.now()}`,
        destination: tripData.destination,
        destinationInfo,
        startDate: tripData.startDate,
        endDate: tripData.endDate,
        duration: tripData.duration,
        groupSize: tripData.groupSize,
        interests: tripData.interests,
        budget: tripData.budget,
        pace: tripData.pace,
        itinerary: dailyItinerary,
        alternatives,
        weather,
        generatedAt: new Date().toISOString(),
        metadata: {
          totalActivities: dailyItinerary.reduce(
            (sum, day) => sum + day.activities.length,
            0
          ),
          totalPOIs: rankedPOIs.length,
        },
      }
    } catch (error) {
      console.error('Itinerary generation error:', error)
      throw error
    }
  }

  async getDestinationInfo(destination) {
    try {
      // Try to get destination info from aggregation service
      const results = await aggregationService.searchDestinations(destination, {
        includeWeather: false,
        includeCurrency: true,
        includePOIs: false,
      })

      if (results && results.length > 0) {
        return results[0]
      }

      return null
    } catch (error) {
      console.error('Error getting destination info:', error)
      return null
    }
  }

  async fetchPOIs(lat, lon, interests) {
    try {
      const categories = this.mapInterestsToCategories(interests)
      const allPOIs = []

      // Fetch POIs for each relevant category
      for (const category of categories) {
        const pois = await openTripMapService.getPOIs(lat, lon, category)
        allPOIs.push(...pois)
      }

      // Remove duplicates
      const uniquePOIs = []
      const seen = new Set()
      allPOIs.forEach(poi => {
        const key = `${poi.lat}_${poi.lon}`
        if (!seen.has(key)) {
          seen.add(key)
          uniquePOIs.push(poi)
        }
      })

      return uniquePOIs
    } catch (error) {
      console.error('Error fetching POIs:', error)
      return []
    }
  }

  mapInterestsToCategories(interests) {
    const categoryMap = {
      culture: 'museum,monument,historic',
      nature: 'natural,parks',
      food: 'restaurant,food',
      nightlife: 'bars,entertainment',
      shopping: 'shops,markets',
      adventure: 'sports,activities',
      relaxation: 'beach,spa',
    }

    const categories = new Set()
    interests.forEach(interest => {
      const cats = categoryMap[interest] || 'tourism'
      cats.split(',').forEach(cat => categories.add(cat))
    })

    return Array.from(categories).length > 0 ? Array.from(categories) : ['tourism']
  }

  async getWeatherForecast(lat, lon, startDate, duration) {
    try {
      const forecast = await weatherService.getForecast(
        lat,
        lon,
        Math.min(duration, 5),
        'metric'
      )
      return forecast
    } catch (error) {
      console.error('Error getting weather forecast:', error)
      return []
    }
  }

  buildDailyItinerary(rankedPOIs, tripData, destinationInfo, weather) {
    const dailyItinerary = []
    const activitiesPerDay = tripData.pace.activitiesPerDay
    const restTime = tripData.pace.restTime // minutes between activities

    // Distribute POIs across days
    for (let day = 1; day <= tripData.duration; day++) {
      const dayStartIndex = (day - 1) * activitiesPerDay
      const dayPOIs = rankedPOIs.slice(dayStartIndex, dayStartIndex + activitiesPerDay)

      const activities = this.buildDayActivities(
        dayPOIs,
        day,
        destinationInfo,
        restTime,
        weather[day - 1]
      )

      dailyItinerary.push({
        day,
        date: this.getDateForDay(tripData.startDate, day - 1),
        activities,
        summary: this.generateDaySummary(activities, day),
      })
    }

    return dailyItinerary
  }

  buildDayActivities(pois, day, destinationInfo, restTime, dayWeather) {
    const activities = []
    let currentTime = '09:00' // Start at 9 AM
    let previousLocation = destinationInfo.coordinates

    pois.forEach((poi, index) => {
      // Calculate travel time from previous location
      const travelTime = this.routing.calculateTravelTime(previousLocation, {
        lat: poi.lat,
        lon: poi.lon,
      })

      // Add travel time to current time
      const startTime = this.addMinutesToTime(currentTime, travelTime)

      // Estimate activity duration (default: 2 hours)
      const duration = this.estimateActivityDuration(poi)
      const endTime = this.addMinutesToTime(startTime, duration)

      activities.push({
        id: `activity_${day}_${index}`,
        poiId: poi.id,
        name: poi.name,
        description: poi.description || `Visit ${poi.name}`,
        category: poi.category || 'attraction',
        startTime,
        endTime,
        duration,
        location: {
          lat: poi.lat,
          lon: poi.lon,
          address: poi.address || '',
        },
        distance: this.routing.calculateDistance(
          previousLocation.lat,
          previousLocation.lon,
          poi.lat,
          poi.lon
        ),
        travelTime,
        weather: dayWeather
          ? {
              condition: dayWeather.description,
              temperature: dayWeather.avgTemp || dayWeather.maxTemp,
              icon: dayWeather.icon,
            }
          : null,
        notes: this.generateActivityNotes(poi, dayWeather),
      })

      // Update for next activity
      currentTime = this.addMinutesToTime(endTime, restTime)
      previousLocation = { lat: poi.lat, lon: poi.lon }
    })

    // Add meal suggestions
    this.addMealSuggestions(activities, destinationInfo, dayWeather)

    return activities
  }

  addMealSuggestions(activities, destinationInfo, _dayWeather) {
    // Add breakfast, lunch, and dinner suggestions
    const meals = [
      { type: 'breakfast', time: '08:00' },
      { type: 'lunch', time: '13:00' },
      { type: 'dinner', time: '19:00' },
    ]

    meals.forEach(meal => {
      activities.push({
        id: `meal_${meal.type}`,
        name: `${meal.type.charAt(0).toUpperCase() + meal.type.slice(1)} Break`,
        description: `Enjoy local ${meal.type} cuisine`,
        category: 'restaurant',
        startTime: meal.time,
        endTime: this.addMinutesToTime(meal.time, 60),
        duration: 60,
        location: destinationInfo.coordinates,
        isMeal: true,
        suggestion: true,
      })
    })
  }

  estimateActivityDuration(poi) {
    // Estimate duration based on category (in minutes)
    const category = (poi.category || '').toLowerCase()

    if (category.includes('museum')) return 120 // 2 hours
    if (category.includes('monument')) return 30 // 30 minutes
    if (category.includes('park')) return 90 // 1.5 hours
    if (category.includes('restaurant')) return 60 // 1 hour
    return 90 // Default 1.5 hours
  }

  addMinutesToTime(time, minutes) {
    const [hours, mins] = time.split(':').map(Number)
    const totalMinutes = hours * 60 + mins + minutes
    const newHours = Math.floor(totalMinutes / 60) % 24
    const newMins = totalMinutes % 60
    return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`
  }

  getDateForDay(startDate, dayOffset) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + dayOffset)
    return date.toISOString().split('T')[0]
  }

  generateDaySummary(activities, day) {
    const activityCount = activities.filter(a => !a.isMeal).length
    const mealCount = activities.filter(a => a.isMeal).length
    return `Day ${day}: ${activityCount} activities, ${mealCount} meals`
  }

  generateActivityNotes(poi, weather) {
    const notes = []
    if (weather) {
      notes.push(
        `Weather: ${weather.description}, ${weather.avgTemp || weather.maxTemp}°C`
      )
    }
    if (poi.description) {
      notes.push(poi.description.substring(0, 100))
    }
    return notes
  }

  generateAlternatives(rankedPOIs, dailyItinerary) {
    // Generate alternative activities for each day
    const alternatives = []

    dailyItinerary.forEach(day => {
      const usedPOIIds = new Set(day.activities.map(a => a.poiId).filter(Boolean))
      const availablePOIs = rankedPOIs.filter(poi => !usedPOIIds.has(poi.id))

      if (availablePOIs.length > 0) {
        alternatives.push({
          day: day.day,
          alternatives: availablePOIs.slice(0, 5).map(poi => ({
            id: poi.id,
            name: poi.name,
            category: poi.category,
            score: poi.score,
            reason: 'Alternative option based on your interests',
          })),
        })
      }
    })

    return alternatives
  }
}

// Export singleton instance
const itineraryBuilder = new ItineraryBuilderAgent()

module.exports = {
  TripIntakeAgent,
  POIRankingAgent,
  RoutingEngine,
  ItineraryBuilderAgent,
  generateItinerary: requirements => itineraryBuilder.generateItinerary(requirements),
}
