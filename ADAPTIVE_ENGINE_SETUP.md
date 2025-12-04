# 🧠 Adaptive Travel Intelligence Engine - Setup Complete

## ✅ What Was Created

### Backend Files

1. **Adaptive Engine Services** (`backend/services/adaptive_engine/`)
   - `index.js` - Main entry point for all monitors
   - `signals.js` - Signal management (create, get, mark applied/dismissed)
   - `weatherMonitor.js` - Checks weather conditions
   - `closureMonitor.js` - Checks venue closures
   - `flightMonitor.js` - Checks flight delays
   - `energyMonitor.js` - Checks pacing issues
   - `geoMonitor.js` - Checks location/distance issues
   - `groupMonitor.js` - Checks group-related issues
   - `mealTimingMonitor.js` - Checks meal timing
   - `smartDayOptimizer.js` - Optimizes itinerary based on signals

2. **Backend Routes** (`backend/routes/adaptive.js`)
   - `GET /api/adaptive/:tripId/signals` - Get signals
   - `POST /api/adaptive/:tripId/applyChanges` - Apply signal changes
   - `POST /api/adaptive/:tripId/dismissSignal` - Dismiss signal
   - `POST /api/adaptive/:tripId/optimize` - Full optimization
   - `POST /api/adaptive/:tripId/check` - Manual trigger (testing)

3. **Cron Jobs** (`backend/cron/`)
   - `weatherCron.js` - Runs every 3 hours
   - `closureCron.js` - Runs every 12 hours
   - `flightCron.js` - Runs every 15 minutes
   - `mealTimingCron.js` - Runs every 2 hours

### Frontend Files

1. **Components**
   - `src/components/SmartAlertsBar.js` - Alert count bar
   - `src/components/OptimizeTodayButton.js` - Optimization button
   - `src/components/ActivityAlertBadge.js` - Activity badges

2. **Modals**
   - `src/components/modals/AlertsModal.js` - View all alerts
   - `src/components/modals/ChangesPreviewModal.js` - Preview changes

3. **Hooks**
   - `src/hooks/useAdaptiveSignals.js` - Polls signals every 30s

4. **API**
   - `src/api/adaptive.js` - API service functions

5. **Integration**
   - `src/screens/ItineraryScreen.js` - Integrated all components
   - `src/components/ActivityItem.js` - Added alert badges

### Database

- `supabase/migrations/001_adaptive_signals.sql` - Migration file

---

## 🚀 Setup Steps

### 1. Install Dependencies

```bash
cd backend
npm install node-cron
```

### 2. Run Supabase Migration

1. Go to your Supabase Dashboard
2. Navigate to SQL Editor
3. Copy the contents of `supabase/migrations/001_adaptive_signals.sql`
4. Paste and run it

### 3. Restart Backend Server

The cron jobs will start automatically when the server starts.

```bash
cd backend
npm start
```

### 4. Test the System

1. Create a trip with an itinerary
2. Wait for cron jobs to run (or manually trigger: `POST /api/adaptive/:tripId/check`)
3. View signals in the ItineraryScreen
4. Test "Optimize Today" button

---

## 📋 API Endpoints

### Get Signals

```
GET /api/adaptive/:tripId/signals?status=pending
```

### Apply Changes

```
POST /api/adaptive/:tripId/applyChanges
Body: { "signalId": "uuid" }
```

### Dismiss Signal

```
POST /api/adaptive/:tripId/dismissSignal
Body: { "signalId": "uuid" }
```

### Optimize Trip

```
POST /api/adaptive/:tripId/optimize
```

### Manual Check (Testing)

```
POST /api/adaptive/:tripId/check
```

---

## 🎯 How It Works

1. **Cron Jobs** run periodically and check all active trips
2. **Monitors** analyze trips and create signals if issues are found
3. **Signals** are stored in `adaptive_signals` table
4. **Frontend** polls for signals every 30 seconds
5. **User** can view alerts, apply changes, or dismiss signals
6. **Optimizer** rebuilds itinerary based on all active signals

---

## 🔧 Customization

### Adjust Cron Schedule

Edit `backend/server.js`:

```javascript
// Weather check every 6 hours instead of 3
cron.schedule('0 */6 * * *', () => {
  weatherCron.run()
})
```

### Adjust Polling Interval

Edit `src/hooks/useAdaptiveSignals.js`:

```javascript
const { enabled = true, pollInterval = 60000 } = options // 60 seconds
```

### Add New Monitor

1. Create file in `backend/services/adaptive_engine/`
2. Export `check(trip)` function
3. Add to `index.js`
4. Create cron job if needed

---

## 📝 Notes

- **Placeholder Logic**: The `smartDayOptimizer.js` uses placeholder logic until AI is integrated
- **Signal Deduplication**: Cron jobs check for duplicate signals before creating new ones
- **RLS Policies**: All database operations respect Row Level Security
- **Error Handling**: All monitors catch errors and return null instead of crashing

---

## 🐛 Troubleshooting

### Cron Jobs Not Running

- Check server logs for cron job messages
- Verify `node-cron` is installed
- Check cron schedule syntax

### Signals Not Appearing

- Verify migration was run
- Check RLS policies allow access
- Check backend logs for errors

### Frontend Not Polling

- Check `tripId` is passed correctly
- Verify API endpoint is accessible
- Check browser console for errors

---

## 🎉 Next Steps

1. Run the Supabase migration
2. Install `node-cron` in backend
3. Restart backend server
4. Test with a real trip
5. Customize monitors as needed
6. Integrate AI when ready (replace placeholder logic in `smartDayOptimizer.js`)
