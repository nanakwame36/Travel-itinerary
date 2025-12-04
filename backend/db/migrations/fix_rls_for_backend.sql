-- Migration: Fix RLS policies to allow backend service role operations
-- Run this in your Supabase SQL Editor
-- 
-- IMPORTANT: The backend should use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS
-- These policies are for client-side operations. If you need backend to work with anon key,
-- you can add a policy that allows service role, but using service_role key is recommended.

-- Option 1: Use service_role key in backend (RECOMMENDED)
-- The service_role key bypasses RLS automatically, so no policy changes needed.
-- Just update your backend/.env to use SUPABASE_SERVICE_ROLE_KEY instead of SUPABASE_ANON_KEY

-- Option 2: If you must use anon key, add a policy for service role
-- This is NOT recommended for security reasons, but here's how if needed:
/*
CREATE POLICY "Service role can manage all trips" ON public.trips
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role')
  WITH CHECK (auth.jwt() ->> 'role' = 'service_role');
*/

-- For now, the recommended solution is to use SUPABASE_SERVICE_ROLE_KEY in backend/.env

