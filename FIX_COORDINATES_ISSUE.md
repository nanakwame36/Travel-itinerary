# 🔧 Fix: Wrong Coordinates for "New York"

## Problem

When searching for "New York", the app is selecting a small town in upstate New York (43.1561681, -75.8449946) instead of New York City (40.7128, -74.006).

This causes Yelp to search in the wrong location and return no results.

## Root Cause

The destination search API returns multiple "New York" results:

1. ❌ Small town "New York" in upstate NY (43.1561681, -75.8449946) - **Currently ranked first**
2. ✅ New York City (40.7128, -74.006) - **Should be first**

## Solution Applied

I've updated the ranking logic in `backend/utils/rankingUtils.js` to:

- Boost major cities (NYC, Paris, London, etc.) by 1000+ points
- Prefer results with coordinates matching well-known major cities
- Give extra boost when country name matches

## What You Need to Do

**RESTART YOUR BACKEND SERVER** for the fix to take effect:

1. Find your backend terminal
2. Press `Ctrl + C` to stop
3. Run `npm start` again
4. Test: Search for "New York" in your app
5. Verify: The first result should be NYC (40.7128, -74.006)

## After Restart

You should see:

- ✅ NYC ranked first in search results
- ✅ Correct coordinates (40.7128, -74.006) being used
- ✅ Yelp returning 10+ businesses with ratings
- ✅ Activities showing star ratings and source badges

---

**Restart the backend server now!**
