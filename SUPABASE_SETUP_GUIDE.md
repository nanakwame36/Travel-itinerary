# Supabase Setup Guide - Step by Step

## Step 1: Create Supabase Account & Project

1. Go to https://supabase.com
2. Click "Start your project" or "Sign up"
3. Sign up with GitHub (recommended) or email
4. Click "New Project"
5. Fill in:
   - **Name**: travel-itinerary-planner (or any name)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free tier is fine
6. Click "Create new project"
7. Wait 2-3 minutes for project to be created

## Step 2: Get Your Credentials

1. Once project is ready, go to **Settings** (gear icon)
2. Click **API** in the left sidebar
3. You'll see:
   - **Project URL**: Copy this (looks like: https://xxxxx.supabase.co)
   - **anon public key**: Copy this (long string)
   - **service_role key**: Copy this (keep secret!)

## Step 3: Run Database Schema

1. In Supabase dashboard, click **SQL Editor** in left sidebar
2. Click **New query**
3. Open `backend/db/schema.sql` from your project
4. Copy ALL the SQL code
5. Paste into Supabase SQL Editor
6. Click **Run** (or press Ctrl+Enter)
7. You should see "Success. No rows returned"

## Step 4: Update Backend .env File

1. Go to your project: `backend/.env`
2. Add your Supabase credentials:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/travel-itinerary
NODE_ENV=development

# Supabase Configuration
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# OpenTripMap API (Optional - has fallback)
OPENTRIPMAP_API_KEY=your_key_here

# OpenAI API (For later - AI itinerary generation)
OPENAI_API_KEY=your_key_here

# Mapbox (For later - maps)
MAPBOX_ACCESS_TOKEN=your_token_here
```

3. Replace `xxxxx` and keys with your actual values

## Step 5: Verify Setup

1. Start backend: `cd backend && npm run dev`
2. Should see: "✅ Connected to MongoDB" (or Supabase if configured)
3. Test endpoint: Visit http://localhost:3000/api/health

## Quick Links

- Supabase Dashboard: https://app.supabase.com
- SQL Editor: In your project → SQL Editor
- API Settings: Settings → API
