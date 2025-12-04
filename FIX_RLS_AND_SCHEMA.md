# 🔧 Fix: RLS Policy Error & Missing Column

## Issues Found

1. **RLS Policy Error (42501)**: Backend can't insert trips because Row-Level Security is blocking it
2. **Missing Column (PGRST204)**: `itinerary_data` column doesn't exist in `trips` table

## Solutions

### ✅ Solution 1: Use Service Role Key (RECOMMENDED)

The backend should use the **service_role** key instead of the **anon** key. The service_role key bypasses RLS automatically.

**Steps:**

1. Get your service_role key from Supabase Dashboard:
   - Go to https://app.supabase.com
   - Select your project
   - Go to Settings → API
   - Copy the **service_role** key (⚠️ Keep this secret!)

2. Update `backend/.env`:

   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   ```

3. Restart the backend server

**Why this works:**

- Service role key bypasses all RLS policies
- Safe for backend/server-side use
- No policy changes needed

---

### ✅ Solution 2: Add Missing Column

The `itinerary_data` column is missing from your database.

**Steps:**

1. Go to Supabase Dashboard → SQL Editor
2. Run this SQL:

```sql
-- Add itinerary_data column to trips table
ALTER TABLE public.trips
ADD COLUMN IF NOT EXISTS itinerary_data JSONB;
```

Or use the migration file: `backend/db/migrations/add_itinerary_data_column.sql`

---

## Quick Fix (If you can't use service_role key)

If you must use the anon key, you need to modify RLS policies. **This is NOT recommended** for security, but here's how:

1. Go to Supabase Dashboard → SQL Editor
2. Run this SQL:

```sql
-- Allow service role to bypass RLS (NOT RECOMMENDED)
CREATE POLICY "Service role can manage all trips" ON public.trips
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');
```

**⚠️ Warning:** This reduces security. Using service_role key is much better.

---

## Verification

After applying fixes:

1. Restart backend server
2. Try creating a trip again
3. Check backend logs - should see "Trip created successfully"

---

## Files Changed

- ✅ `backend/db/supabaseClient.js` - Now uses service_role key when available
- ✅ `backend/db/schema.sql` - Added `itinerary_data` column
- ✅ `backend/db/migrations/add_itinerary_data_column.sql` - Migration file
- ✅ `backend/db/migrations/fix_rls_for_backend.sql` - RLS fix documentation
