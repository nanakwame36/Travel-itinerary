# How to Get Trip ID for Testing

## Method 1: Browser Console (Easiest)

1. Open your app in the browser
2. Navigate to the **Itinerary Screen** for any trip
3. Open Browser Console (F12)
4. Paste this code:

```javascript
// Get trip ID from React component
const getTripId = () => {
  // Try to find trip ID from window/React DevTools
  if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    // This will work if React DevTools is installed
    console.log('React DevTools detected');
  }
  
  // Alternative: Check localStorage or sessionStorage
  const stored = localStorage.getItem('trip') || sessionStorage.getItem('trip');
  if (stored) {
    const trip = JSON.parse(stored);
    return trip.id;
  }
  
  return null;
};

// Or check the current URL if it contains trip ID
const urlParams = new URLSearchParams(window.location.search);
const tripId = urlParams.get('tripId') || urlParams.get('id');

console.log('Trip ID:', tripId || getTripId());
```

## Method 2: From Network Tab

1. Open Browser DevTools (F12)
2. Go to **Network** tab
3. Navigate to Itinerary screen
4. Look for API calls like `/api/trips/` or `/api/adaptive/`
5. The trip ID will be in the URL

## Method 3: From Component Props (React DevTools)

1. Install React DevTools browser extension
2. Open DevTools → **Components** tab
3. Select `ItineraryScreen` component
4. Look for `route.params.trip.id` in props

## Method 4: Use the Built-in Test Button

Just use the test button in the ItineraryScreen - it automatically gets the trip ID!

