# 🚀 Quick Setup: Yelp + Eventbrite (100% FREE)

## Step 1: Get Yelp API Key (5 minutes)

### 1. Go to Yelp Developers

👉 https://www.yelp.com/developers

### 2. Sign In / Sign Up

- Click "Get Started" or "Sign In"
- Use your Yelp account (or create one - it's free)

### 3. Create an App

👉 https://www.yelp.com/developers/v3/manage_app

1. Click **"Create New App"**
2. Fill in:
   - **App Name**: `Travel Itinerary App`
   - **Description**: `Travel planning app for destination activities`
   - **Industry**: Travel
   - **Website**: `http://localhost` (or your website)
3. Click **"Create App"**

### 4. Copy Your API Key

- After creating, you'll see your **API Key**
- It looks like: `Bearer ...` or just the token
- **Copy it!**

---

## Step 2: Get Eventbrite API Key (5 minutes)

### 1. Go to Eventbrite

👉 https://www.eventbrite.com/

- Sign in or create account (free)

### 2. Get Your Token

👉 https://www.eventbrite.com/myaccount/apps/

1. Click **"Create API Key"** or **"Generate Token"**
2. Fill in:
   - **Application Name**: `Travel Itinerary App`
   - **Description**: `Travel planning app`
3. Click **"Create"** or **"Generate"**
4. **Copy your Personal OAuth Token**

---

## Step 3: Add to Your Project

### Create/Edit `backend/.env` file:

```env
# Yelp Fusion API (FREE)
YELP_API_KEY=your_yelp_api_key_here

# Eventbrite API (FREE)
EVENTBRITE_API_KEY=your_eventbrite_token_here

# Existing APIs (if you have them)
OPENTRIPMAP_API_KEY=your_opentripmap_key_here
```

### Replace:

- `your_yelp_api_key_here` with your actual Yelp API key
- `your_eventbrite_token_here` with your actual Eventbrite token

---

## Step 4: Restart Your Backend

```bash
cd backend
npm start
```

---

## ✅ That's It!

Your app will now use:

- ✅ **Yelp** for restaurants and dining (FREE)
- ✅ **Eventbrite** for local events (FREE)
- ✅ **OpenTripMap** as fallback (if you have the key)

**No credit card required!** 🎉

---

## 🧪 Test It

1. Open your app
2. Select a destination (e.g., "Paris")
3. Choose a trip type (Leisure/Business/Adventure/Romantic)
4. Check the "Destination Insights" section
5. You should see activities with:
   - ⭐ Ratings (from Yelp)
   - 📅 Events (from Eventbrite)
   - 🏷️ Categories

---

## 📊 What You'll Get

### From Yelp:

- Restaurant recommendations
- Ratings and review counts
- Food photos
- Price indicators ($, $$, $$$)
- Business URLs

### From Eventbrite:

- Upcoming local events
- Event dates and times
- Booking links
- Event categories

---

## 🐛 Troubleshooting

### "API key not configured" warning

- ✅ This is normal - the app works without keys (uses fallback)
- ✅ Make sure keys are in `backend/.env` (not root `.env`)
- ✅ Restart backend after adding keys

### No activities showing

- Check that keys are copied correctly (no extra spaces)
- Check backend console for errors
- Verify API keys are valid

### Yelp rate limit

- Free tier: 5,000 calls/day
- Should be plenty for most apps
- If exceeded, wait 24 hours or upgrade

---

## 💡 Next Steps (Optional)

Later, if you want even better quality:

- Add Google Places API (has free tier)
- See `HOW_TO_GET_API_KEYS.md` for instructions

But for now, **Yelp + Eventbrite is perfect!** 🎯
