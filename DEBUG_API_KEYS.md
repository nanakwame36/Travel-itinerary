# 🔍 Debug: Why APIs Might Not Be Working

## What Your Logs Show

✅ **API calls working**: 200 OK responses  
⚠️ **Only 3 activities**: Likely from OpenTripMap fallback (no ratings/images)

## Check Your Backend Console

When you select a destination, look at your **backend terminal** (where `npm start` is running). You should see:

### ✅ If APIs are working:

```
[DestinationSuggestionsService] Fetching activities for trip type: leisure
[YelpService] Searching businesses for leisure at lat:54.7, lon:-3.2
[YelpService] Found 5 businesses
[EventbriteService] Searching events for leisure at lat:54.7, lon:-3.2
[EventbriteService] Found 3 events
[DestinationSuggestionsService] Added 5 Yelp businesses
[DestinationSuggestionsService] Added 3 Eventbrite events
```

### ⚠️ If APIs are NOT working:

```
[YelpService] Yelp API key not configured
[EventbriteService] Eventbrite API key not configured
[DestinationSuggestionsService] Added 0 Yelp businesses
[DestinationSuggestionsService] Added 0 Eventbrite events
[DestinationSuggestionsService] Added 3 OpenTripMap POIs
```

---

## Common Issues

### Issue 1: Backend Not Restarted

**Fix**: Restart backend after adding API keys

```bash
# Stop backend (Ctrl+C)
# Then restart:
cd backend
npm start
```

### Issue 2: API Keys Not Loaded

**Check**: Look for warnings in backend console:

- `Yelp API key not configured` → Keys not loaded
- **Fix**: Restart backend

### Issue 3: Location Has No Data

**Problem**: Some locations (like "United Kingdom" - too broad) might not have Yelp/Eventbrite data
**Fix**: Try specific cities:

- ✅ "London, UK" (not "United Kingdom")
- ✅ "Paris, France" (not "France")
- ✅ "New York, USA" (not "United States")

### Issue 4: API Rate Limits

**Problem**: Yelp has 5,000 calls/day limit
**Fix**: Wait a bit, then try again

---

## Quick Test

1. **Check backend console** for API logs
2. **Try "London, UK"** (specific city, not country)
3. **Look for these logs**:
   - `[YelpService] Found X businesses`
   - `[EventbriteService] Found X events`

---

## What You Should See

**If APIs work:**

- Activities with ⭐ ratings
- Source badges (Yelp, Eventbrite)
- Images
- More than 3 activities (usually 5-10+)

**If only fallback:**

- Generic activities (no ratings)
- Only 3 activities
- No source badges

---

## Next Steps

1. ✅ **Check backend console** - Look for Yelp/Eventbrite logs
2. ✅ **Try specific city** - "London" not "United Kingdom"
3. ✅ **Restart backend** if you see "API key not configured"
4. ✅ **Share backend logs** if still not working

The frontend is working fine - we just need to see what the backend is doing! 🔍
