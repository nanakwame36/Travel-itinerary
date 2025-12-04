# 🔐 Environment Variables Setup

## Create `.env` File

1. **Create a new file** named `.env` in the root directory (same folder as `package.json`)

2. **Copy and paste this content:**

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://eozkwdyjmawecwwbqsim.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvemt3ZHlqbWF3ZWN3d2Jxc2ltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjI0MjYsImV4cCI6MjA3OTc5ODQyNn0.08sKrrTBQ0Ztr9s34jUZ46-WcLrvHSkmvaojot8nPDw

# Mapbox (Optional - for interactive globe)
# EXPO_PUBLIC_MAPBOX_TOKEN=your_mapbox_token_here

# Weather API (Optional - for weather data)
# Get free API key from: https://openweathermap.org/api
# OPENWEATHER_API_KEY=your_openweather_api_key_here

# Currency API (Optional - for currency conversion)
# exchangerate-api.com works without a key, but you can get a free key for higher limits
# EXCHANGERATE_API_KEY=your_exchangerate_api_key_here
```

3. **Save the file**

4. **Restart your frontend server:**
   ```bash
   # Stop current server (Ctrl+C)
   npm start
   ```

## ✅ Verification

After restarting, the app should:

- ✅ Show Login screen (if not logged in)
- ✅ Allow you to sign up
- ✅ Allow you to sign in
- ✅ Connect to your Supabase project

## 🔗 Your Supabase Project

- **Project URL:** https://eozkwdyjmawecwwbqsim.supabase.co
- **Dashboard:** https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim
- **Status:** ✅ Database schema already set up
- **Status:** ✅ Auth configured

## 📝 Notes

- The `.env` file is in `.gitignore` (won't be committed to Git)
- These are public keys (safe for frontend use)
- Never commit `.env` files to version control
