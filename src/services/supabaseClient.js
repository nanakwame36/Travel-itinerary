/**
 * Supabase Client for Frontend
 * Handles authentication and database operations
 */
import { createClient } from '@supabase/supabase-js'

// Get Supabase credentials from environment
// For Expo, use EXPO_PUBLIC_ prefix for client-side variables
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    '❌ Supabase credentials not found!\n' +
      'Please add to your .env file:\n' +
      'EXPO_PUBLIC_SUPABASE_URL=your_supabase_url\n' +
      'EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key'
  )
} else {
  console.log('✅ Supabase client initialized', {
    url: SUPABASE_URL.substring(0, 30) + '...',
    hasKey: !!SUPABASE_ANON_KEY,
  })
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
