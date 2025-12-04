# 🐛 Debug: Yelp/Eventbrite Not Showing

## Current Status

✅ **API Keys ARE in `.env` file:**

- Yelp: 128 chars
- Eventbrite: 18 chars

❌ **But backend is returning default activities:**

- Only 3 generic activities
- No ratings
- No source field (means Yelp/Eventbrite not being called)

## Root Cause

**The backend server needs to be RESTARTED** to load the API keys from `.env`.

When Node.js starts, it reads `.env` once at startup. If you added the keys after the server started, they won't be loaded until you restart.

## Solution: Restart Backend Server

### Step 1: Find Your Backend Terminal

Look for the terminal window showing:

```
🚀 Server running on http://0.0.0.0:3000
```

### Step 2: Stop the Server

Press `Ctrl + C` in that terminal

### Step 3: Start It Again

```bash
cd backend
npm start
```

### Step 4: Verify Keys Are Loaded

When the server starts, you should now see:

```
🔑 API Key Status:
  Yelp API Key: ✅ Loaded (128 chars)
  Eventbrite API Key: ✅ Loaded (18 chars)
  Google Places API Key: ❌ NOT FOUND

🚀 Server running on http://0.0.0.0:3000
```

### Step 5: Test in Your App

1. Select "New York" in your app
2. **Check the BACKEND terminal** (not browser console)
3. You should see logs like:
   ```
   [YelpService] ✅ API key found, searching businesses for leisure...
   [YelpService] Found 10 businesses
   [DestinationSuggestionsService] ✅ Yelp returned 10 businesses
   [DestinationSuggestionsService] Added 10 Yelp businesses with source: yelp
   ```

## What You Should See After Restart

### ✅ Success (Yelp/Eventbrite Working):

- Activities with **star ratings** (4.5⭐)
- **"Yelp"** or **"Eventbrite"** source badges
- **Restaurant images**
- **More than 3 activities** (usually 5-10)

### ❌ Still Not Working?

If you still see only 3 generic activities after restarting:

1. **Check backend terminal logs** when you select "New York"
   - Look for `[YelpService]` or `[EventbriteService]` logs
   - If you see `❌ API key not configured`, the server didn't load the keys

2. **Verify .env file location:**
   - Should be in `backend/.env` (not root `.env`)
   - Keys should be: `YELP_API_KEY=...` and `EVENTBRITE_API_KEY=...`

3. **Test API keys directly:**

   ```bash
   cd backend
   node test-api-keys.js
   ```

   Should show: `✅ API keys are loaded!`

4. **Check for API errors:**
   - Look for `❌ Yelp API failed:` or `❌ Eventbrite API failed:` in backend logs
   - These would indicate API authentication issues

## Quick Test After Restart

Run this to test if the server has keys loaded:

```bash
cd backend
node check-running-server.js
```

Should show:

```
✅ Server is running and responded:
{
  "yelp": true,
  "eventbrite": true,
  ...
}
```

---

**After restarting, share the backend terminal logs when you select "New York"!**
