# 🔑 How to Get API Keys - Step-by-Step Guide

## 💰 Pricing Summary (TL;DR)

| API               | Cost          | Free Tier                            | Credit Card Required?                    |
| ----------------- | ------------- | ------------------------------------ | ---------------------------------------- |
| **Google Places** | Pay-as-you-go | $200/month credit (~11,000 requests) | ✅ Yes (but free tier covers most usage) |
| **Yelp**          | FREE          | 5,000 calls/day                      | ❌ No                                    |
| **Eventbrite**    | FREE          | Generous limits                      | ❌ No                                    |

**Recommendation**: Start with **Yelp + Eventbrite** (both 100% free), then add Google Places if you need more features.

---

## 1. Google Places API Key ⭐ (Recommended - Start Here)

### Step 1: Create Google Cloud Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Sign in with your Google account (or create one)
3. Click "Get Started" or "Create Project"

### Step 2: Create a Project

1. Click the project dropdown at the top
2. Click "New Project"
3. Name it: `Travel Itinerary App` (or any name)
4. Click "Create"

### Step 3: Enable Places API

1. In the left menu, go to **"APIs & Services" > "Library"**
2. Search for **"Places API"**
3. Click on **"Places API"** (the new one)
4. Click **"Enable"**
5. Also enable **"Places API (New)"** if available

### Step 4: Create API Key

1. Go to **"APIs & Services" > "Credentials"**
2. Click **"+ CREATE CREDENTIALS"**
3. Select **"API Key"**
4. Your key will be created! Copy it immediately
5. (Optional) Click "Restrict Key" to limit usage:
   - Under "API restrictions", select "Restrict key"
   - Choose "Places API" and "Places API (New)"
   - Click "Save"

### Step 5: Add to Your Project

Add to `backend/.env`:

```env
GOOGLE_PLACES_API_KEY=AIzaSy...your_key_here
```

**Cost**:

- ✅ **FREE**: $200 credit/month (covers ~11,000 requests)
- 💰 **After free tier**: ~$0.017 per request
- **For most apps**: Free tier is usually enough!

---

## 2. Yelp Fusion API Key 🍽️

### Step 1: Create Yelp Account

1. Go to [Yelp Developers](https://www.yelp.com/developers)
2. Click **"Get Started"** or **"Sign In"**
3. Sign in with your Yelp account (or create one)

### Step 2: Create an App

1. Go to [Yelp Manage App](https://www.yelp.com/developers/v3/manage_app)
2. Click **"Create New App"**
3. Fill in:
   - **App Name**: `Travel Itinerary App`
   - **Description**: `Travel planning app for destination activities`
   - **Industry**: Travel
   - **Website**: Your website (or `http://localhost` for testing)
4. Click **"Create App"**

### Step 3: Get Your API Key

1. After creating the app, you'll see your **API Key**
2. Copy the key (it looks like: `Bearer ...` or just the token part)

### Step 4: Add to Your Project

Add to `backend/.env`:

```env
YELP_API_KEY=your_yelp_api_key_here
```

**Cost**:

- ✅ **100% FREE** - No credit card required
- 📊 **Limit**: 5,000 calls/day (plenty for most apps)

---

## 3. Eventbrite API Key 📅

### Step 1: Create Eventbrite Account

1. Go to [Eventbrite](https://www.eventbrite.com/)
2. Sign up or sign in

### Step 2: Get API Key

1. Go to [Eventbrite API Documentation](https://www.eventbrite.com/platform/api/)
2. Click **"Get Started"** or **"Sign In"**
3. Go to [Eventbrite API Key Page](https://www.eventbrite.com/myaccount/apps/)
4. Click **"Create API Key"** or **"Generate Token"**
5. Fill in:
   - **Application Name**: `Travel Itinerary App`
   - **Description**: `Travel planning app`
6. Copy your **Personal OAuth Token**

### Step 3: Add to Your Project

Add to `backend/.env`:

```env
EVENTBRITE_API_KEY=your_eventbrite_token_here
```

**Cost**:

- ✅ **100% FREE** - No credit card required
- 📊 **Rate limits**: Varies, but generous for personal/small apps

---

## Quick Setup Checklist

### Option 1: Full Setup (All APIs)

```env
# backend/.env
GOOGLE_PLACES_API_KEY=AIzaSy...
YELP_API_KEY=your_yelp_key
EVENTBRITE_API_KEY=your_eventbrite_token
```

### Option 2: Minimal Setup (Just Google Places - Best Value)

```env
# backend/.env
GOOGLE_PLACES_API_KEY=AIzaSy...
```

### Option 3: Free Setup (Yelp + Eventbrite)

```env
# backend/.env
YELP_API_KEY=your_yelp_key
EVENTBRITE_API_KEY=your_eventbrite_token
```

---

## Testing Your Keys

After adding keys to `backend/.env`, restart your backend server:

```bash
cd backend
npm start
```

Then test by:

1. Opening your app
2. Selecting a destination
3. Choosing a trip type (Leisure/Business/Adventure/Romantic)
4. Check if activities show with ratings, images, etc.

---

## Troubleshooting

### "API key not configured" warning

- ✅ Keys are optional - app works without them (uses fallback)
- ✅ Check that keys are in `backend/.env` (not root `.env`)
- ✅ Restart backend server after adding keys

### "Quota exceeded" error

- Google Places: Check usage in [Google Cloud Console](https://console.cloud.google.com/apis/api/places-backend.googleapis.com/quotas)
- Yelp: Free tier is 5,000 calls/day
- Eventbrite: Check rate limits in API dashboard

### Keys not working

- Verify keys are copied correctly (no extra spaces)
- Check API is enabled (for Google Places)
- Verify billing is set up (for Google Places - free tier available)

---

## Recommended Order

1. **Start with Google Places** - Best quality, most features
2. **Add Yelp** - Great for restaurants (free!)
3. **Add Eventbrite** - For events (free!)

---

## Security Tips

1. **Never commit `.env` files to Git** (should be in `.gitignore`)
2. **Restrict API keys** when possible (especially Google)
3. **Use environment variables** in production
4. **Monitor usage** to avoid unexpected charges

---

## Need Help?

- **Google Places**: [Documentation](https://developers.google.com/maps/documentation/places/web-service)
- **Yelp**: [Documentation](https://www.yelp.com/developers/documentation/v3)
- **Eventbrite**: [Documentation](https://www.eventbrite.com/platform/api/)
