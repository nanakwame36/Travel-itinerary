# Quick Setup - Steps 1, 2, 3

## ⚡ Quick Start Checklist

### ✅ Step 1: Supabase Setup (5 minutes)

1. **Create Account**: https://supabase.com → Sign up
2. **Create Project**:
   - Click "New Project"
   - Name: `travel-itinerary`
   - Choose region
   - Set database password (save it!)
   - Wait 2-3 minutes

3. **Get Credentials**:
   - Settings → API
   - Copy: Project URL, anon key, service_role key

### ✅ Step 2: Database Schema (2 minutes)

1. In Supabase: Click **SQL Editor**
2. Click **New query**
3. Open `backend/db/schema.sql` from your project
4. Copy ALL code and paste in SQL Editor
5. Click **Run** ✅

### ✅ Step 3: Configure Environment (1 minute)

1. Open `backend/.env` file
2. Add your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

3. Save the file

### ✅ Step 4: Start Servers

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**

```bash
npm start
# Press 'w' for web
```

### 🎉 Done!

Your app should now be running with:

- ✅ Supabase database connected
- ✅ All API endpoints working
- ✅ Frontend dashboard ready

## Need Help?

- See `SUPABASE_SETUP_GUIDE.md` for detailed instructions
- See `SETUP_COMPLETE.md` for full setup guide
