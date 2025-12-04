# 🔍 What to Look For in Backend Logs

## When You Select a Destination (e.g., "New York")

### ✅ If Yelp is Working, You Should See:

```
[DestinationSuggestionsService] Fetching activities for trip type: leisure
[YelpService] Searching businesses for leisure at lat:40.7128, lon:-74.006
[YelpService] Found 10 businesses
[DestinationSuggestionsService] Yelp returned 10 businesses
[DestinationSuggestionsService] Added 10 Yelp businesses with source: yelp
[DestinationSuggestionsService] Activity sources: [
  { name: 'Restaurant Name', source: 'yelp', rating: 4.5 },
  { name: 'Another Place', source: 'yelp', rating: 4.8 },
  ...
]
[DestinationSuggestionsService] Returning 5 activities
[DestinationSuggestionsService] Returning result: {
  activitiesCount: 5,
  activitySources: [
    { name: '...', source: 'yelp', rating: 4.5 },
    ...
  ]
}
```

### ❌ If Yelp is NOT Working, You'll See:

```
[YelpService] Yelp API key not configured
[DestinationSuggestionsService] Yelp returned no data
[DestinationSuggestionsService] Added 0 Yelp businesses
```

---

## Quick Fix

### 1. Restart Backend (MOST IMPORTANT!)

```bash
# In backend terminal, press Ctrl+C to stop
# Then:
npm start
```

### 2. Check Backend Console

After restarting, when you select "New York" in your app, look at the **backend terminal** (not browser console).

You should see the Yelp logs above.

### 3. Check Browser Console

In your browser console, expand the object:

```
[API] Quick suggestions data received: Object
```

Click on it and check:

- `topActivities` array
- Each activity should have `source: 'yelp'`
- Activities should have `rating` values

---

## If Still Not Working

Share the backend console output when you select a destination. Look for:

- `[YelpService]` logs
- `[DestinationSuggestionsService] Added X Yelp businesses`
- `Activity sources:` log

This will tell us exactly what's happening! 🔍
