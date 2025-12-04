# Travel Itinerary Backend API

RESTful API backend for the Travel Itinerary Planner application.

## Tech Stack

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB

## Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)

### Installation

1. Install dependencies:

```bash
cd backend
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your MongoDB connection string
```

3. Start MongoDB (if running locally):

```bash
# On Windows (if installed as service, it should auto-start)
# Or download MongoDB Community Server
```

4. Start the server:

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Trips

- `GET /api/trips` - Get all trips
- `GET /api/trips/:id` - Get a single trip
- `POST /api/trips` - Create a new trip
- `PUT /api/trips/:id` - Update a trip
- `DELETE /api/trips/:id` - Delete a trip

### Activities

- `GET /api/activities/trip/:tripId` - Get all activities for a trip
- `POST /api/activities/trip/:tripId` - Add an activity to a trip
- `PUT /api/activities/trip/:tripId/activity/:activityId` - Update an activity
- `DELETE /api/activities/trip/:tripId/activity/:activityId` - Delete an activity

### Health Check

- `GET /api/health` - Check API status

## Environment Variables

- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `NODE_ENV` - Environment (development/production)

## MongoDB Setup

### Local MongoDB

1. Download and install MongoDB Community Server
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/travel-itinerary`

### MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get your connection string
4. Update `MONGODB_URI` in `.env`
