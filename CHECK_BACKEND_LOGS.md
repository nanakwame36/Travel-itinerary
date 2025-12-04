# 🔍 How to Check Backend Logs for Yelp/Eventbrite

## Where to Find Backend Logs

The backend logs appear in the **terminal where you ran `npm start`** (NOT the browser console).

### Step 1: Find Your Backend Terminal

Look for a terminal/command prompt window that shows:

```
🚀 Server running on http://0.0.0.0:3000
✅ Using Supabase for database
```

This is your **backend terminal**.

### Step 2: Select a Destination in Your App

1. Open your app
2. Type "New York"
3. Click on "New York, USA" from suggestions

### Step 3: Look at Backend Terminal

**You should see logs like:**

#### ✅ If Yelp is Working:

```
[DestinationSuggestionsService] Fetching activities for trip type: leisure
[YelpService] Searching businesses for leisure at lat:40.7128, lon:-74.006
[YelpService] Found 10 businesses
[DestinationSuggestionsService] Yelp returned 10 businesses
[DestinationSuggestionsService] Added 10 Yelp businesses with source: yelp
[DestinationSuggestionsService] Activity sources: [
  { name: 'Restaurant Name', source: 'yelp', rating: 4.5 },
  ...
]
```

#### ❌ If Yelp is NOT Working:

```
[YelpService] Yelp API key not configured
```

OR

```
[DestinationSuggestionsService] Yelp returned no data
```

### Step 4: Share the Logs

Copy and paste what you see in the **backend terminal** (not browser console) when you select a destination.

---

## Quick Test

If you can't find the backend terminal, run this test:

```bash
cd backend
node test-backend-api-call.js
```

This will show you exactly what the backend is returning.

---

## What the Test Showed

The test showed:

- ⚠️ **Only 3 generic activities** (default fallback)
- ⚠️ **No ratings** (means Yelp/Google Places not used)
- ⚠️ **No source field** (means APIs not being called)

**This means the backend server needs to be restarted!**
