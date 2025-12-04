const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

const supabaseUrl = process.env.SUPABASE_URL || ''
// Use service_role key for backend (bypasses RLS) or fallback to anon key
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ ERROR: Supabase credentials not found!')
  console.error('   Please create a .env file in the backend directory with:')
  console.error('   SUPABASE_URL=your_supabase_url')
  console.error(
    '   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key (recommended for backend)'
  )
  console.error('   OR SUPABASE_ANON_KEY=your_anon_key (if service_role not available)')
  console.error('')
  console.error(
    '   Note: Service role key bypasses RLS and is required for backend operations.'
  )
  console.error('   The server will continue but database operations will fail.')
}

// Use service_role key if available (bypasses RLS), otherwise use anon key
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Test connection on startup
if (supabaseUrl && supabaseKey) {
  supabase
    .from('trips')
    .select('count')
    .limit(1)
    .then(() => {
      console.log('✅ Supabase connection successful')
    })
    .catch(error => {
      console.error('❌ Supabase connection test failed:', error.message)
    })
}

module.exports = supabase
