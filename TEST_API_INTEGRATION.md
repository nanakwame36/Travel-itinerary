# 🧪 Test Your API Integration

## Current Status

✅ **API Keys Added**: Yelp and Eventbrite keys are in `backend/.env`  
⚠️ **Activities Showing**: Generic activities (no ratings/images yet)

This means the APIs might not be returning data yet. Let's test!

---

## Step 1: Verify Backend is Running

1. **Check if backend is running:**
   - Look for terminal window with `npm start` or `node server.js`
   - Should see: `🚀 Server running on http://0.0.0.0:3000`

2. **If not running, start it:**
   ```bash
   cd backend
   npm start
   ```

---

## Step 2: Check Backend Console Logs

When you select a destination (like "Istanbul"), look at your backend console. You should see:

```
[DestinationSuggestionsService] Fetching activities for trip type: business
[DestinationSuggestionsService] Added X Google Places activities
[DestinationSuggestionsService] Added X Yelp businesses
[DestinationSuggestionsService] Added X Eventbrite events
```

**If you see errors:**

- `API key not configured` - Keys not loaded (restart backend)
- `401 Unauthorized` - Invalid API key
- `429 Too Many Requests` - Rate limit (wait a bit)

---

## Step 3: Restart Backend (Important!)

After adding API keys, you **must restart** the backend:

1. **Stop the backend** (Ctrl+C in terminal)
2. **Start it again:**
   ```bash
   cd backend
   npm start
   ```

This loads the new API keys from `.env`.

---

## Step 4: Test with Different Destinations

Try these destinations (they usually have more API data):

1. **Paris, France** - Lots of Yelp restaurants
2. **New York, USA** - Many events on Eventbrite
3. **Tokyo, Japan** - Good coverage
4. **London, UK** - Strong API data

**Istanbul** might have limited data in Yelp/Eventbrite databases.

---

## Step 5: What You Should See

When APIs are working, activities will show:

### ✅ From Yelp:

- ⭐ **Star ratings** (e.g., "4.5⭐")
- 📊 **Review counts** (e.g., "(123 reviews)")
- 🏷️ **"Yelp" source badge**
- 📸 **Food photos** (if available)

### ✅ From Eventbrite:

- 📅 **Event dates**
- 🔗 **Booking links** (clickable)
- 🏷️ **"Eventbrite" source badge**
- 📸 **Event images** (if available)

---

## Step 6: Check Browser Console (Web)

1. Open Developer Tools (F12)
2. Go to "Console" tab
3. Look for logs like:
   ```
   [PremiumSearchModule] Fetching insights for: Istanbul
   [API] Fetching quick suggestions: http://...
   ```

---

## Troubleshooting

### Still seeing generic activities?

1. ✅ **Restart backend** (most common issue)
2. ✅ **Check backend console** for errors
3. ✅ **Try different destination** (Paris, New York)
4. ✅ **Wait a moment** - APIs might be rate-limited
5. ✅ **Check API keys** are correct in `.env`

### Backend not starting?

- Check if port 3000 is already in use
- Verify Node.js is installed
- Check for syntax errors in `.env` file

---

## Expected Behavior

**Without API keys:**

- Shows generic activities (what you're seeing now)
- Uses OpenTripMap fallback

**With API keys working:**

- Shows rich activities with ratings, images, badges
- Real restaurant recommendations from Yelp
- Local events from Eventbrite

---

## Quick Test Checklist

- [ ] Backend is running
- [ ] Backend restarted after adding keys
- [ ] No errors in backend console
- [ ] Tried different destination (Paris/New York)
- [ ] Checked browser console for API calls
- [ ] Waited a few seconds for API responses

**Once all checked, you should see rich activity data!** 🎉
