# MongoDB Setup Guide

## Option 1: MongoDB Atlas (Cloud - Recommended for Windows)

### Step 1: Create Free Account

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up for a free account
3. Create a free cluster (M0 - Free tier)

### Step 2: Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your database password
5. Replace `<dbname>` with `travel-itinerary`

### Step 3: Update .env File

Update `backend/.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/travel-itinerary?retryWrites=true&w=majority
```

### Step 4: Whitelist IP

1. In Atlas, go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0) for development
4. Or add your specific IP

## Option 2: Local MongoDB (Windows)

### Install MongoDB Community Server

1. Download: https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install as Windows Service (recommended)
5. Install MongoDB Compass (GUI tool - optional)

### Start MongoDB

- If installed as service, it starts automatically
- Or run: `net start MongoDB` (as Administrator)

### Connection String

Use in `backend/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/travel-itinerary
```

## Quick Start (Using Atlas - Easiest)

1. Sign up at MongoDB Atlas (free)
2. Create cluster (takes 3-5 minutes)
3. Get connection string
4. Update `backend/.env` with your connection string
5. Whitelist IP (0.0.0.0/0 for development)
6. Start backend: `cd backend && npm run dev`

## Test Connection

Once MongoDB is set up, start the backend:

```bash
cd backend
npm run dev
```

You should see:

```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

If you see connection errors, check:

- Connection string is correct
- IP is whitelisted (for Atlas)
- MongoDB service is running (for local)
