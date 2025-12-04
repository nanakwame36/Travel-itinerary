# ✨ "Optimize Today" Button - What It Does

## Overview

The **"Optimize Today"** button appears in the Itinerary screen when you have a trip with activities. It uses the Adaptive Engine to automatically improve your itinerary based on real-time signals.

## What It Does

1. **Collects All Active Signals**
   - Weather alerts (rain, storms affecting outdoor activities)
   - Closure alerts (venues closed on certain days)
   - Meal timing issues (missing meals, bad timing)
   - Pacing issues (too many activities, no breaks)
   - Location issues (activities too spread out)
   - Group issues (restaurants needing reservations)

2. **Applies Smart Optimizations**
   - **Weather**: Adds notes to outdoor activities, suggests indoor alternatives
   - **Closures**: Marks activities that may be closed, adds verification notes
   - **Pacing**: Removes excess activities if too many, adds breaks between activities
   - **Meals**: Automatically adds missing breakfast/lunch/dinner at appropriate times
   - **Location**: Reorders activities by location to minimize travel time

3. **Shows Preview**
   - Opens `ChangesPreviewModal` showing:
     - **Before**: Your current itinerary
     - **After**: The optimized itinerary
   - You can review changes before applying

4. **Applies Changes**
   - Updates your trip's `itinerary_data` in the database
   - Marks all applied signals as "applied"
   - Refreshes the itinerary view

## When to Use It

- ✅ When you see alerts in the Smart Alerts Bar
- ✅ When weather conditions change
- ✅ When you want to optimize meal timing
- ✅ When your day feels too packed
- ✅ When activities are too spread out geographically

## Example Scenario

**Before Optimization:**

- Day 1: 12 activities, no lunch break, outdoor activities scheduled during rain
- Alert: "Weather alert: Rain expected tomorrow"
- Alert: "Meal timing: Missing lunch on Day 1"
- Alert: "Pacing: Too many activities (12) on Day 1"

**After Optimization:**

- Day 1: 8 activities (removed 4), lunch added at 12:30 PM
- Outdoor activities marked with weather notes
- Activities reordered by location
- All alerts resolved

## Technical Details

- **API Endpoint**: `POST /api/adaptive/:tripId/optimize`
- **Backend Service**: `backend/services/adaptive_engine/smartDayOptimizer.js`
- **Frontend Component**: `src/components/OptimizeTodayButton.js`
- **Result**: Returns optimized itinerary with all signals applied
