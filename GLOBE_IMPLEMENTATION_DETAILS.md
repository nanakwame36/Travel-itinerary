# 🌍 Interactive Globe - Technical Implementation Details

## Architecture

### Component Structure

```
DiscoverScreen
├── ViewToggle (Globe/List/Map)
├── InteractiveGlobe (Main component)
│   ├── MapView (react-native-maps)
│   ├── LocationMarker (Selected location)
│   └── PopularPins (Popular destinations)
├── SelectionCard (Shows selected destination)
└── PopularDestinationsGrid (Existing grid)
```

## react-native-maps Setup

### Installation

```bash
npx expo install react-native-maps
```

### Configuration

- **iOS:** Add to `app.json`:

  ```json
  "ios": {
    "config": {
      "googleMapsApiKey": "YOUR_KEY"
    }
  }
  ```

- **Android:** Add to `app.json`:

  ```json
  "android": {
    "config": {
      "googleMapsApiKey": "YOUR_KEY"
    }
  }
  ```

- **Web:** Uses Google Maps JavaScript API

### Alternative: Mapbox

- Better for web
- Free tier available
- No API key needed for basic usage

## Component API

### InteractiveGlobe Props

```typescript
{
  onLocationSelect: (location: {
    lat: number;
    lon: number;
    city: string;
    country: string;
    countryCode: string;
  }) => void;
  showPopularPins?: boolean;
  initialRegion?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
}
```

## Reverse Geocoding

### Using expo-location

```javascript
import * as Location from 'expo-location'

const reverseGeocode = async (lat, lon) => {
  const result = await Location.reverseGeocodeAsync({
    latitude: lat,
    longitude: lon,
  })

  return {
    city: result[0].city || result[0].name,
    country: result[0].country,
    countryCode: result[0].isoCountryCode,
  }
}
```

### Using Nominatim (Backend)

- Already have service!
- More accurate
- Better for international locations

## User Flow

1. User opens Discover screen
2. Sees interactive globe
3. Taps anywhere on globe
4. Gets coordinates (lat, lon)
5. Reverse geocodes to city/country
6. Shows selection card with:
   - City name
   - Country + flag
   - "Create Trip" button
   - "View Details" button
7. User can tap again to change selection

## Performance Considerations

- **Lazy loading:** Load globe only when needed
- **Debounce taps:** Prevent multiple rapid selections
- **Cache geocoding:** Store recent lookups
- **Optimize markers:** Limit popular destination pins

## Accessibility

- **Screen reader support:** Announce selected location
- **Keyboard navigation:** Tab through controls
- **High contrast mode:** Ensure visibility
- **Touch targets:** Minimum 44x44px

## Error Handling

- **No location found:** Show "Unknown location"
- **Geocoding fails:** Fallback to coordinates
- **Map load fails:** Show error message
- **Network issues:** Retry with exponential backoff
