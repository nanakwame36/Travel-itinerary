# 🔗 Search Aggregation Layer Documentation

## ✅ Implementation Complete!

A unified search aggregation layer that combines all data sources into a single endpoint for your frontend.

---

## 🎯 Purpose

Instead of your frontend making multiple API calls to different services, you now have **one unified endpoint** that:

- ✅ Aggregates data from OpenTripMap, Nominatim, Weather, Currency APIs
- ✅ Returns a single, comprehensive response
- ✅ Reduces frontend complexity
- ✅ Improves performance (parallel API calls on backend)
- ✅ Better error handling and fallbacks

---

## 📡 API Endpoints

### 1. Unified Search

```
GET /api/search?query=paris&weather=true&currency=true&pois=true
```

**Query Parameters:**

- `query` (required) - Search query (city/destination name, min 2 chars)
- `weather` (optional) - Include weather data (`true`/`false`, default: `false`)
- `currency` (optional) - Include currency info (`true`/`false`, default: `false`)
- `pois` (optional) - Include Points of Interest (`true`/`false`, default: `false`)

**Response:**

```json
{
  "query": "paris",
  "count": 3,
  "options": {
    "includeWeather": true,
    "includeCurrency": true,
    "includePOIs": true
  },
  "results": [
    {
      "id": "dest_48.86_2.35",
      "name": "Paris",
      "city": "Paris",
      "country": "France",
      "countryCode": "FR",
      "coordinates": {
        "lat": 48.8566,
        "lon": 2.3522
      },
      "weather": {
        "temperature": 15,
        "description": "clear sky",
        "icon": "01d",
        "humidity": 65,
        "windSpeed": 3.5
      },
      "currency": {
        "countryCode": "FR",
        "currency": "EUR",
        "symbol": "€"
      },
      "pois": [
        {
          "id": "xid123",
          "name": "Eiffel Tower",
          "lat": 48.8584,
          "lon": 2.2945,
          "category": "tourism"
        }
      ]
    }
  ]
}
```

---

### 2. Get Destination Details

```
GET /api/search/details?lat=40.7128&lon=-74.0060&weather=true&forecast=true&currency=true&pois=true
```

**Query Parameters:**

- `lat` (required) - Latitude
- `lon` (required) - Longitude
- `weather` (optional) - Include current weather (default: `true`)
- `forecast` (optional) - Include 5-day forecast (`true`/`false`, default: `false`)
- `currency` (optional) - Include currency info (default: `true`)
- `pois` (optional) - Include POIs (default: `true`)
- `description` (optional) - Include description (default: `true`)

**Response:**

```json
{
  "name": "New York",
  "city": "New York",
  "country": "United States",
  "countryCode": "US",
  "state": "New York",
  "coordinates": {
    "lat": 40.7128,
    "lon": -74.006
  },
  "displayName": "New York, New York, United States",
  "weather": {
    "current": {
      "temperature": 22,
      "feelsLike": 21,
      "description": "clear sky",
      "icon": "01d",
      "humidity": 65,
      "windSpeed": 3.5,
      "pressure": 1013,
      "visibility": 10,
      "sunrise": "2025-11-27T06:30:00.000Z",
      "sunset": "2025-11-27T17:45:00.000Z"
    },
    "forecast": [
      {
        "date": "2025-11-28",
        "minTemp": 18,
        "maxTemp": 25,
        "avgTemp": 22,
        "description": "partly cloudy",
        "icon": "02d"
      }
    ]
  },
  "currency": {
    "countryCode": "US",
    "currency": "USD",
    "symbol": "$"
  },
  "pois": [
    {
      "id": "xid456",
      "name": "Statue of Liberty",
      "lat": 40.6892,
      "lon": -74.0445,
      "category": "tourism"
    }
  ],
  "description": "New York is a vibrant city...",
  "image": "https://..."
}
```

---

### 3. Get by Coordinates (All Data)

```
GET /api/search/coordinates?lat=40.7128&lon=-74.0060
```

**Query Parameters:**

- `lat` (required) - Latitude
- `lon` (required) - Longitude

**Response:** Same as `/details` endpoint, but includes all data by default (weather, forecast, currency, POIs, description).

---

## 💻 Frontend Usage

### Before (Multiple API Calls):

```javascript
// ❌ Old way - multiple API calls
const searchDestinations = async query => {
  const destinations = await fetch(`/api/destinations/search?query=${query}`)
  const weather = await fetch(`/api/weather/current?lat=${lat}&lon=${lon}`)
  const currency = await fetch(`/api/currency/country?code=${countryCode}`)
  const pois = await fetch(`/api/destinations/pois?lat=${lat}&lon=${lon}`)
  // ... combine data manually
}
```

### After (Single API Call):

```javascript
// ✅ New way - single unified call
const searchDestinations = async query => {
  const response = await fetch(
    `/api/search?query=${query}&weather=true&currency=true&pois=true`
  )
  const data = await response.json()
  // All data is already combined!
  return data.results
}
```

### Example: Search with All Data

```javascript
// Search for destinations with weather, currency, and POIs
const results = await fetch(
  'http://localhost:3000/api/search?query=paris&weather=true&currency=true&pois=true'
)
const { results } = await results.json()

results.forEach(dest => {
  console.log(dest.name) // "Paris"
  console.log(dest.weather) // Weather data
  console.log(dest.currency) // Currency info
  console.log(dest.pois) // Points of Interest
})
```

### Example: Get Complete Destination Details

```javascript
// Get comprehensive details for a location
const destination = await fetch(
  'http://localhost:3000/api/search/details?lat=48.8566&lon=2.3522&forecast=true'
)
const data = await destination.json()

console.log(data.name) // "Paris"
console.log(data.weather.current) // Current weather
console.log(data.weather.forecast) // 5-day forecast
console.log(data.currency) // EUR info
console.log(data.pois) // Top 10 POIs
console.log(data.description) // Description
```

---

## 🏗️ Architecture

```
Frontend
   │
   │ Single API Call
   ▼
/api/search (Aggregation Layer)
   │
   ├─► OpenTripMap Service (Destinations, POIs)
   ├─► Nominatim Service (Geocoding)
   ├─► Weather Service (Current + Forecast)
   └─► Currency Service (Exchange Rates)
   │
   │ Parallel API Calls
   ▼
Unified Response
```

---

## ✨ Benefits

1. **Simplified Frontend**
   - One API call instead of multiple
   - Consistent data structure
   - Less error handling code

2. **Better Performance**
   - Parallel API calls on backend
   - Single round-trip to frontend
   - Reduced network overhead

3. **Easier Maintenance**
   - All aggregation logic in one place
   - Easy to add new data sources
   - Centralized error handling

4. **Flexible Options**
   - Choose what data to include
   - Optimize for different use cases
   - Reduce payload size when needed

---

## 🔧 Implementation Details

### Services Used:

- ✅ `openTripMapService` - Destination search, POIs
- ✅ `nominatimService` - Reverse geocoding, place search
- ✅ `weatherService` - Current weather, forecasts
- ✅ `currencyService` - Currency info by country

### Features:

- ✅ Automatic deduplication of results
- ✅ Priority-based result sorting
- ✅ Graceful error handling (continues if one API fails)
- ✅ Optional data inclusion (only fetch what you need)
- ✅ Parallel API calls for performance

---

## 📝 Migration Guide

### Update Your Frontend Code:

**Old:**

```javascript
// Multiple calls
const dest = await fetch(`/api/destinations/search?query=${query}`)
const weather = await fetch(`/api/weather/current?lat=${lat}&lon=${lon}`)
```

**New:**

```javascript
// Single call
const response = await fetch(`/api/search?query=${query}&weather=true`)
const { results } = await response.json()
// results[0] contains destination + weather
```

---

## 🚀 Next Steps

1. **Update Frontend Components:**
   - Replace multiple API calls with `/api/search`
   - Update `SearchBar.js` to use new endpoint
   - Update `DestinationCard.js` to use unified data structure

2. **Test the Endpoints:**

   ```bash
   # Test search
   curl "http://localhost:3000/api/search?query=paris&weather=true&currency=true"

   # Test details
   curl "http://localhost:3000/api/search/details?lat=48.8566&lon=2.3522&forecast=true"
   ```

3. **Optimize:**
   - Cache frequently searched destinations
   - Add rate limiting
   - Monitor API usage

---

## ✅ Status

- ✅ Aggregation service implemented
- ✅ Unified search endpoint created
- ✅ Comprehensive details endpoint created
- ✅ All data sources integrated
- ✅ Error handling and fallbacks
- ✅ Ready to use!
