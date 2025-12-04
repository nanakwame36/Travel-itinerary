# Your Supabase Setup - Quick Guide

## ✅ Your Project is Ready!

**Project ID**: `eozkwdyjmawecwwbqsim`  
**Dashboard**: https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim

## Step 1: Get API Keys

1. **Go to API Settings**:
   - Click **Settings** (⚙️) in left sidebar
   - Click **API**
   - Or visit: https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim/settings/api

2. **Copy These Values**:
   - **Project URL**: `https://eozkwdyjmawecwwbqsim.supabase.co`
   - **anon public** key: (starts with `eyJhbGci...`)
   - **service_role** key: (starts with `eyJhbGci...`) - Keep this secret!

## Step 2: Run Database Schema

1. **Go to SQL Editor**:
   - Click **SQL Editor** in left sidebar
   - Or visit: https://supabase.com/dashboard/project/eozkwdyjmawecwwbqsim/sql/new

2. **Run Schema**:
   - Click **New query**
   - Open `backend/db/schema.sql` from your project
   - Copy ALL the SQL code
   - Paste in the SQL Editor
   - Click **Run** (or press Ctrl+Enter)
   - Should see: "Success. No rows returned" ✅

## Step 3: Update .env File

Open `backend/.env` and add:

```env
SUPABASE_URL=https://eozkwdyjmawecwwbqsim.supabase.co
SUPABASE_ANON_KEY=paste_your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=paste_your_service_role_key_here
```

## Step 4: Test Connection

After updating .env, I can help you start the servers!
