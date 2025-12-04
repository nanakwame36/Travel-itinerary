# Setup Guide - Backend & Frontend

## Backend Setup

### 1. Install MongoDB

**Option A: Local MongoDB**

- Download from [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- Install and start MongoDB service
- Default connection: `mongodb://localhost:27017/travel-itinerary`

**Option B: MongoDB Atlas (Cloud - Free)**

- Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get your connection string
- Update `backend/.env` with your connection string

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment

Create `backend/.env` file:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/travel-itinerary
NODE_ENV=development
```

For MongoDB Atlas, use:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/travel-itinerary
```

### 4. Start Backend Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:3000`

## Frontend Setup

### 1. Install Dependencies (if not already done)

```bash
npm install
```

### 2. Start Frontend

```bash
npm start
```

Then press:

- `w` for web
- `a` for Android
- `i` for iOS

## Running Both Together

### Terminal 1 - Backend

```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend

```bash
npm start
```

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/trips` - Get all trips
- `POST /api/trips` - Create trip
- `GET /api/trips/:id` - Get trip by ID
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip
- `GET /api/activities/trip/:tripId` - Get activities for trip
- `POST /api/activities/trip/:tripId` - Add activity
- `PUT /api/activities/trip/:tripId/activity/:activityId` - Update activity
- `DELETE /api/activities/trip/:tripId/activity/:activityId` - Delete activity

## Troubleshooting

### Backend won't start

- Check if MongoDB is running
- Verify `.env` file exists and has correct MONGODB_URI
- Check if port 3000 is available

### Frontend can't connect to backend

- Ensure backend is running on port 3000
- Check `src/utils/api.js` - API_BASE_URL should be `http://localhost:3000/api`
- For Android emulator, use `http://10.0.2.2:3000/api` instead of localhost

### MongoDB connection errors

- Verify MongoDB is installed and running
- Check connection string in `.env`
- For Atlas, ensure IP whitelist includes your IP (0.0.0.0/0 for development)
