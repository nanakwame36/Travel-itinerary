# Global Destination Search - Implementation Guide

## Architecture Overview

### 1. **Local City Cache (Instant)**

- **Location**: `backend/data/cities.json`
- **Size**: 5,000 cities
- **Purpose**: Instant suggestions, offline support
- **Format**: JSON array with `name`, `country`, `country_code`, `lat`, `lon`, `population`

### 2. **OpenTripMap Autosuggest (Global)**

- **Service**: `backend/services/openTripMapService.js`
- **Endpoint**: `/places/autosuggest`
- **Purpose**: Global city coverage, robust data
- **Fallback**: Geoname endpoint if autosuggest fails

### 3. **Nominatim Fallback (Validation)**

- **Service**: `backend/services/nominatimService.js`
- **API**: OpenStreetMap Nominatim
- **Purpose**: Validates place names, accurate coordinates
- **Usage**: Only when local cache has < 5 results or query is specific

### 4. **Smart Ranking**

- **Service**: `backend/utils/rankingUtils.js`
- **Algorithm**: Multi-factor scoring
- **Priority**: Exact matches → Starts with → Contains → Popularity

## Backend Endpoint

### GET `/api/destinations/search-destination?query={text}&limit={number}`

**Response Format:**

```json
[
  {
    "id": "paris_france",
    "city_name": "Paris",
    "name": "Paris",
    "country": "France",
    "country_code": "FR",
    "flag": "🇫🇷",
    "lat": 48.8566,
    "lon": 2.3522,
    "state": "Île-de-France",
    "type": "city",
    "display_name": "Paris, France"
  }
]
```

## Frontend Component

### SearchBar.js

**Props:**

- `onSelectDestination(destination)` - Callback when destination selected
- `placeholder` - Search input placeholder text
- `style` - Custom container styles

**Features:**

- ✅ 300ms debounced search
- ✅ Smooth fade + slide animations
- ✅ Flag icons display
- ✅ Keyboard handling
- ✅ Loading states
- ✅ Empty state handling

**Usage:**

```javascript
import SearchBar from '../components/SearchBar'

;<SearchBar
  onSelectDestination={destination => {
    navigation.navigate('CreateTrip', { destination })
  }}
  placeholder="Where do you want to go?"
/>
```

## Ranking Algorithm

### Scoring System

1. **Perfect Match** (2000 points)
   - "Paris, France" when searching "Paris, France"

2. **Exact City Match** (1500 points)
   - "Paris" when searching "Paris"
   - +200 bonus if country info available

3. **Exact Country Match** (1000 points)
   - "France" when searching "France"

4. **Starts With** (800 points)
   - "Paris" when searching "Par"

5. **Contains** (300 points)
   - "Paris" when searching "aris"

6. **Quality Boosts**
   - Nominatim importance: up to 100 points
   - Population: up to 50 points
   - Capital city: +30 points
   - Data source quality: +10-20 points

### Result: "Paris, France" always appears first when searching "Paris"

## Example Integration

### HomeScreenNew.js

```javascript
import SearchBar from '../components/SearchBar'

const handleSearchSelect = destination => {
  // Navigate to CreateTrip with pre-filled destination
  navigation.navigate('CreateTrip', {
    destination: {
      city_name: destination.city_name,
      country: destination.country,
      lat: destination.lat,
      lon: destination.lon,
      flag: destination.flag,
    },
  })
}

;<SearchBar
  onSelectDestination={handleSearchSelect}
  placeholder="Where do you want to go?"
/>
```

### CreateTripScreen.js

```javascript
export default function CreateTripScreen({ route, navigation }) {
  const { destination } = route.params || {}

  // Pre-fill form with destination data
  const [city, setCity] = useState(destination?.city_name || '')
  const [country, setCountry] = useState(destination?.country || '')
  // ...
}
```

## Performance Optimizations

1. **Debouncing**: 300ms delay prevents excessive API calls
2. **Local Cache First**: Instant results from local JSON
3. **Parallel Requests**: OpenTripMap and Nominatim can run in parallel
4. **Result Limiting**: Max 20 results per query
5. **Caching**: Consider adding response caching for popular queries

## Error Handling

- Local cache failures: Continue with API results
- OpenTripMap failures: Fall back to Nominatim
- Nominatim failures: Return local cache results
- All failures: Return empty array (graceful degradation)

## Next Steps

1. **Expand cities.json** to 5,000 cities
   - Use GeoNames database
   - Or import from World Cities Database
   - Or use city database API

2. **Add Response Caching**
   - Cache popular queries in memory
   - TTL: 1 hour

3. **Add Analytics**
   - Track popular searches
   - Improve ranking based on user selections

4. **Add Recent Searches**
   - Store in AsyncStorage
   - Show at top of dropdown
