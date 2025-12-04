# 👀 Where to See Your API Keys & Results

## 1️⃣ Where to See Your API Keys

### Location: `backend/.env` file

**To view:**

1. Open `backend/.env` in your code editor
2. Look for these lines:

```env
# Yelp Fusion API (FREE)
YELP_API_KEY=OlhBd-4FIkQWmQNhvCvn5e22TFw30gkTk3NNC6WE8a5rhXTJg1bQ-07Pk-hIz1KOe41W__YKfstZNKKa8vALPu1i1-BJ_bmugfwqYgx9PjvGBJlspzJCBgWrY90raXYx

# Eventbrite API (FREE)
EVENTBRITE_API_KEY=S24JSK5U27ESHDMHBZ
```

**✅ Your keys are already there!**

---

## 2️⃣ Where to See the Results in Your App

### Step 1: Start Your Backend

```bash
cd backend
npm start
```

### Step 2: Open Your App

- Web: Open in browser (usually `http://localhost:8081` or similar)
- Mobile: Run your Expo app

### Step 3: Navigate to Home Page

- You should see the search module with destination input

### Step 4: Select a Destination

1. Type a destination (e.g., "Paris", "New York", "Tokyo")
2. Click on a suggestion from the dropdown

### Step 5: Choose a Trip Type

- Click one of the trip type buttons:
  - 🏖️ **Leisure**
  - 💼 **Business**
  - 🧭 **Adventure**
  - ❤️ **Romantic**

### Step 6: Look for "Destination Insights" Section

**You'll see:**

- 📊 **"Destination Insights"** card (with trip type badge)
- ⭐ **"Suggested activities"** section with:
  - Activity names
  - ⭐ **Ratings** (from Yelp) - if available
  - 📸 **Images** (from Yelp/Eventbrite) - if available
  - 🏷️ **Categories** (Dining, Events, etc.)
  - 🔗 **Booking links** (clickable) - if available
  - 📅 **Event dates** (from Eventbrite) - if available
  - 🏷️ **Source badges** (Yelp, Eventbrite, Google)

---

## 3️⃣ What You Should See

### From Yelp API:

- ✅ Restaurant recommendations
- ✅ Star ratings (⭐ 4.5)
- ✅ Review counts (e.g., "(123 reviews)")
- ✅ Food photos
- ✅ Price indicators ($, $$, $$$)
- ✅ Source badge: "Yelp"

### From Eventbrite API:

- ✅ Local events
- ✅ Event dates
- ✅ Booking links (clickable)
- ✅ Event categories
- ✅ Source badge: "Eventbrite"

---

## 4️⃣ How to Verify It's Working

### Check Browser Console (Web):

1. Open Developer Tools (F12)
2. Go to "Console" tab
3. Look for logs like:
   ```
   [DestinationSuggestionsService] Added X Yelp businesses
   [DestinationSuggestionsService] Added X Eventbrite events
   ```

### Check Backend Console:

Look for:

```
[DestinationSuggestionsService] Fetching activities for trip type: leisure
[DestinationSuggestionsService] Added X Google Places activities
[DestinationSuggestionsService] Added X Yelp businesses
[DestinationSuggestionsService] Added X Eventbrite events
```

---

## 5️⃣ Troubleshooting

### If you don't see activities:

1. ✅ Make sure backend is running (`npm start` in backend folder)
2. ✅ Check that API keys are in `backend/.env` (not root `.env`)
3. ✅ Restart backend after adding keys
4. ✅ Check browser/backend console for errors

### If you see activities but no ratings/images:

- This is normal if:
  - Yelp/Eventbrite don't have data for that location
  - The APIs are rate-limited (wait a bit)
  - Fallback to OpenTripMap is being used

### If you see "API key not configured" warning:

- This is just a warning - app still works with fallback
- Make sure keys are in `backend/.env` and restart backend

---

## 🎯 Quick Test

1. **Open your app**
2. **Type "Paris"** in destination field
3. **Select "Paris, France"** from dropdown
4. **Click "Leisure"** trip type
5. **Look below** - you should see "Destination Insights" with activities!

**That's where you'll see the Yelp and Eventbrite data!** 🎉
