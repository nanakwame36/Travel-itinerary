# 🔍 Check Why Yelp/Eventbrite Data Isn't Showing

## Quick Checklist

### 1. ✅ API Keys Are Set

Your `.env` file has:

- ✅ Yelp API Key
- ✅ Eventbrite API Key

### 2. ⚠️ Backend Must Be Restarted

**IMPORTANT**: After adding API keys, you MUST restart the backend:

```bash
# Stop backend (Ctrl+C)
cd backend
npm start
```

### 3. 🔍 Check Backend Console Logs

When you select a destination, look at your **backend terminal**. You should see:

**If Yelp is working:**

```
[YelpService] Searching businesses for leisure at lat:40.7128, lon:-74.006
[YelpService] Found 10 businesses
[DestinationSuggestionsService] Yelp returned 10 businesses
[DestinationSuggestionsService] Added 10 Yelp businesses with source: yelp
```

**If Eventbrite is working:**

```
[EventbriteService] Searching events for leisure at lat:40.7128, lon:-74.006
[EventbriteService] Found 3 events
[DestinationSuggestionsService] Eventbrite returned 3 events
[DestinationSuggestionsService] Added 3 Eventbrite events with source: eventbrite
```

**If APIs are NOT working:**

```
[YelpService] Yelp API key not configured
[EventbriteService] Eventbrite API key not configured
```

### 4. 🧪 Test APIs Directly

Run the test script:

```bash
cd backend
node test-apis.js
```

You should see:

- ✅ Yelp: Found X businesses
- ⚠️ Eventbrite: Found 0 events (404 error - known issue)

### 5. 📊 Check Frontend Console

In your browser console, when activities load, you should see:

```
[API] Quick suggestions data received: {activitiesCount: X, ...}
```

Check if activities have `source: 'yelp'` or `source: 'eventbrite'`.

---

## Common Issues

### Issue 1: Backend Not Restarted

**Symptom**: No Yelp/Eventbrite logs in backend console
**Fix**: Restart backend server

### Issue 2: API Keys Not Loaded

**Symptom**: Backend shows "API key not configured"
**Fix**:

1. Check keys are in `backend/.env` (not root `.env`)
2. Restart backend
3. Verify keys are correct (no extra spaces)

### Issue 3: No Data for Location

**Symptom**: APIs called but return 0 results
**Fix**: Try different destinations:

- ✅ "New York, USA" (good Yelp coverage)
- ✅ "London, UK" (good coverage)
- ✅ "Paris, France" (good coverage)
- ❌ "United Kingdom" (too broad - use "London, UK" instead)

### Issue 4: Eventbrite 404 Errors

**Symptom**: Eventbrite always returns 0 events
**Status**: Known issue - Eventbrite API endpoint may need different authentication
**Workaround**: Yelp should still work and provide restaurant data

---

## What You Should See

### In Activities List:

- ⭐ **Star ratings** (from Yelp)
- 🏷️ **"Yelp" source badge** (if from Yelp)
- 🏷️ **"Eventbrite" source badge** (if from Eventbrite)
- 📸 **Images** (if available)
- 🔗 **Booking links** (if available)

### If Only Seeing Generic Activities:

- No ratings
- No source badges
- Only 3 activities
- **This means**: Only OpenTripMap fallback is working

---

## Next Steps

1. **Check backend console** - Look for Yelp/Eventbrite logs
2. **Restart backend** if you see "API key not configured"
3. **Try "New York" or "London"** - Better API coverage
4. **Share backend logs** if still not working

The frontend code is correct - the issue is likely backend not calling the APIs or APIs returning no data.
