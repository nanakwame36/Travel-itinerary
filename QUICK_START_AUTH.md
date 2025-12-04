# 🚀 Quick Start - Authentication

## ✅ Your Supabase Credentials

- **Project URL:** `https://eozkwdyjmawecwwbqsim.supabase.co`
- **Anon Key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvemt3ZHlqbWF3ZWN3d2Jxc2ltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjI0MjYsImV4cCI6MjA3OTc5ODQyNn0.08sKrrTBQ0Ztr9s34jUZ46-WcLrvHSkmvaojot8nPDw`

## 📝 Step 1: Create `.env` File

Create a file named `.env` in the root directory with:

```env
EXPO_PUBLIC_SUPABASE_URL=https://eozkwdyjmawecwwbqsim.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVvemt3ZHlqbWF3ZWN3d2Jxc2ltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjI0MjYsImV4cCI6MjA3OTc5ODQyNn0.08sKrrTBQ0Ztr9s34jUZ46-WcLrvHSkmvaojot8nPDw
```

## 🔄 Step 2: Restart Server

```bash
# Stop current server (Ctrl+C)
npm start
```

## 🧪 Step 3: Test Authentication

1. **Open the app** - You should see the Login screen
2. **Click "Sign Up"**
3. **Fill in:**
   - Full Name: `Test User`
   - Email: `test@example.com`
   - Password: `password123` (min 6 chars)
   - Confirm Password: `password123`
4. **Click "Create Account"**
5. **Check email** - Supabase sends verification email
6. **Sign In** - Use your email and password

## ✅ Expected Behavior

- ✅ Login screen shows when not authenticated
- ✅ Sign up creates account successfully
- ✅ Sign in works with credentials
- ✅ After login, you see Home screen
- ✅ Trips are user-specific
- ✅ Profile shows your email/name
- ✅ Logout works

## 🔐 Security Notes

- ✅ Anon key is **safe for frontend** (public)
- ✅ RLS (Row Level Security) should be enabled on tables
- ✅ `.env` file is in `.gitignore` (won't be committed)
- ✅ Never share service_role key publicly

## 🐛 Troubleshooting

### "Supabase credentials not found"

- ✅ Check `.env` file exists in root directory
- ✅ Verify variable names: `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- ✅ Restart server after creating `.env`

### "Sign Up Failed"

- ✅ Check email format (must be valid)
- ✅ Password must be at least 6 characters
- ✅ Check Supabase dashboard for errors
- ✅ Verify Supabase project is active

### "Can't Sign In"

- ✅ Verify email and password
- ✅ Check if email was verified (check spam folder)
- ✅ Try creating a new account

## 📊 Your Supabase Dashboard

- **URL:** https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim
- **Auth Users:** Settings → Authentication → Users
- **Database:** Table Editor → See your tables
- **API Logs:** Logs → API Logs

## 🎉 Next Steps After Auth Works

1. Test creating a trip (should save to your user account)
2. Test viewing trips (should only show your trips)
3. Test logout and login again
4. Verify trips persist between sessions
