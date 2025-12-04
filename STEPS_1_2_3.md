# 🚀 Steps 1, 2, 3 - Quick Setup

## STEP 1: Create Supabase Project (5 min)

### Visual Guide:

```
1. Visit: https://supabase.com
   └─> Click "Start your project"

2. Sign Up / Login
   └─> Use GitHub (recommended) or Email

3. Create New Project
   └─> Click "New Project" button
   └─> Fill in:
       • Name: travel-itinerary-planner
       • Database Password: [Create strong password]
       • Region: [Choose closest]
       • Plan: Free
   └─> Click "Create new project"
   └─> Wait 2-3 minutes ⏳
```

## STEP 2: Get Your Credentials (2 min)

### Visual Guide:

```
In Supabase Dashboard:

Settings (⚙️) → API
   │
   ├─> Project URL
   │   └─> Copy: https://xxxxx.supabase.co
   │
   ├─> anon public key
   │   └─> Copy: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   │
   └─> service_role key (secret!)
       └─> Copy: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## STEP 3: Run Database Schema (2 min)

### Visual Guide:

```
In Supabase Dashboard:

SQL Editor → New query
   │
   ├─> Open file: backend/db/schema.sql
   │
   ├─> Copy ALL SQL code
   │
   ├─> Paste in Supabase SQL Editor
   │
   └─> Click "Run" (or Ctrl+Enter)
       └─> Should see: "Success. No rows returned" ✅
```

## STEP 4: Update .env File (1 min)

### Your .env file is at: `backend/.env`

Add these lines (replace with your actual values):

```env
# Add these to your existing .env file:

SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

## STEP 5: Start Servers

### Terminal 1 - Backend:

```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend:

```bash
npm start
# Press 'w' for web
```

## ✅ Verification

1. Backend should show: Server running on http://localhost:3000
2. Frontend should open at: http://localhost:19006
3. Test API: Visit http://localhost:3000/api/health

---

**Total Time: ~10 minutes**

Need help? See `SUPABASE_SETUP_GUIDE.md` for detailed instructions.
