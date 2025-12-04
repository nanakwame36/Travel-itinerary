# 🔌 Smart API Integration Guide

## Overview

The destination insights system now aggregates data from multiple external APIs to provide rich, real-time activity suggestions based on trip type.

## Integrated APIs

### 1. **Google Places API** ⭐ (Highest Priority)

- **Purpose**: Rich activity data with ratings, photos, reviews
- **Best For**: All trip types
- **Features**:
  - Ratings and review counts
  - High-quality photos
  - Detailed place information
  - Opening hours
  - Price levels
  - Website links

**Setup:**

1. Get API key from [Google Cloud Console](https://console.cloud.google.com/)
2. Enable "Places API" and "Places API (New)"
3. Add to `.env`:
   ```
   GOOGLE_PLACES_API_KEY=your_api_key_here
   ```

**Cost**: Pay-as-you-go, $200 free credit/month

---

### 2. **Yelp Fusion API** 🍽️

- **Purpose**: Restaurants and dining experiences
- **Best For**: Leisure, Business, Romantic trips
- **Features**:
  - Restaurant ratings and reviews
  - Food photos
  - Price indicators
  - Business URLs

**Setup:**

1. Get API key from [Yelp Developers](https://www.yelp.com/developers)
2. Add to `.env`:
   ```
   YELP_API_KEY=your_api_key_here
   ```

**Cost**: Free tier available (5,000 calls/day)

---

### 3. **Eventbrite API** 📅

- **Purpose**: Local events and experiences
- **Best For**: Leisure, Adventure trips
- **Features**:
  - Upcoming events
  - Event dates and times
  - Booking links
  - Event categories

**Setup:**

1. Get API key from [Eventbrite Developers](https://www.eventbrite.com/platform/api/)
2. Add to `.env`:
   ```
   EVENTBRITE_API_KEY=your_api_key_here
   ```

**Cost**: Free tier available

---

## How It Works

### Smart Aggregation

When a user selects a destination and trip type:

1. **Parallel API Calls**: All APIs are called simultaneously for speed
2. **Trip-Type Filtering**: Each API receives trip-type-specific queries
3. **Deduplication**: Duplicate activities are removed
4. **Prioritization**: Results sorted by:
   - Source quality (Google Places > Yelp > Eventbrite > OpenTripMap)
   - Ratings (if available)
5. **Fallback**: If external APIs fail, falls back to OpenTripMap

### Trip Type Mapping

**Leisure:**

- Google Places: tourist_attraction, amusement_park, museum, shopping_mall
- Yelp: restaurants, food, tours, amusementparks, museums
- Eventbrite: Music, Food & Drink, Travel & Outdoor

**Business:**

- Google Places: restaurant, cafe, lodging, point_of_interest
- Yelp: restaurants, hotels, cafes
- Eventbrite: Business & Professional, Science & Technology

**Adventure:**

- Google Places: park, campground, gym, stadium, amusement_park
- Yelp: outdoorgear, hiking, sports, tours
- Eventbrite: Sports & Fitness, Travel & Outdoor

**Romantic:**

- Google Places: restaurant, park, art_gallery, museum, spa
- Yelp: restaurants, wine_bars, romantic, spas
- Eventbrite: Travel & Outdoor, Health & Wellness

---

## Frontend Display

Activities now show:

- ⭐ **Ratings** (if available)
- 📸 **Images** (if available)
- 🔗 **Booking Links** (clickable)
- 📊 **Source Badges** (Google, Yelp, Eventbrite)
- 📝 **Review Counts** (if available)
- 🏷️ **Categories**

---

## Environment Variables

Add to `backend/.env`:

```env
# Google Places API
GOOGLE_PLACES_API_KEY=your_google_places_api_key

# Yelp Fusion API
YELP_API_KEY=your_yelp_api_key

# Eventbrite API
EVENTBRITE_API_KEY=your_eventbrite_api_key

# Existing APIs
OPENTRIPMAP_API_KEY=your_opentripmap_key
```

---

## Service Files

- `backend/services/googlePlacesService.js` - Google Places integration
- `backend/services/yelpService.js` - Yelp Fusion integration
- `backend/services/eventbriteService.js` - Eventbrite integration
- `backend/services/destinationSuggestionsService.js` - Aggregation logic

---

## Testing

1. **Without API Keys**: System falls back to OpenTripMap (basic POIs)
2. **With Partial Keys**: Works with available APIs, falls back for missing ones
3. **With All Keys**: Full rich experience with ratings, images, booking links

---

## Future Enhancements

- [ ] Pinterest API integration (for inspiration images)
- [ ] Viator/Expedia Activities API (for bookable tours)
- [ ] Caching layer for API responses
- [ ] User preference learning
- [ ] Seasonal activity recommendations

---

## Troubleshooting

**No activities showing:**

- Check API keys in `.env`
- Verify API quotas haven't been exceeded
- Check backend logs for API errors
- System will fall back to OpenTripMap if all external APIs fail

**Images not loading:**

- Google Places photos require valid API key
- Check CORS settings if on web
- Images are optional, activities will still show without them

**Ratings missing:**

- Only Google Places and Yelp provide ratings
- OpenTripMap fallback doesn't include ratings
- This is expected behavior
