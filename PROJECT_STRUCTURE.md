# Travel Itinerary Planner - Project Structure

## 📁 Complete Folder Structure

```
travel-itinerary-planner/
├── App.js                          # Main app entry with navigation
├── app.json                        # Expo configuration
├── package.json                    # Frontend dependencies
│
├── backend/                        # Backend API Server
│   ├── server.js                   # Express server entry point
│   ├── package.json                # Backend dependencies
│   ├── .env                        # Environment variables
│   │
│   ├── db/                         # Database configuration
│   │   ├── supabaseClient.js      # Supabase client setup
│   │   └── schema.sql              # Database schema
│   │
│   ├── routes/                     # API Routes
│   │   ├── trips.js                # Trip endpoints
│   │   ├── activities.js          # Activity endpoints
│   │   ├── destinations.js         # Destination search endpoints
│   │   └── prebuilt.js             # Prebuilt itinerary endpoints
│   │
│   ├── controllers/                # Route controllers
│   │   ├── tripsController.js      # Trip business logic
│   │   ├── destinationsController.js
│   │   └── prebuiltController.js
│   │
│   └── services/                   # External service integrations
│       ├── openTripMapService.js   # OpenTripMap API integration
│       └── itineraryService.js     # AI itinerary generation (TODO)
│
└── src/                            # Frontend Source Code
    ├── screens/                     # Screen Components
    │   ├── HomeScreenNew.js        # New home screen (main)
    │   ├── HomeScreen.js           # Legacy home screen
    │   ├── CreateTripScreen.js     # Create new trip
    │   ├── TripDetailScreen.js     # Trip details (legacy)
    │   ├── AddActivityScreen.js    # Add activity to trip
    │   ├── DiscoverScreen.js       # Discover destinations
    │   ├── ItineraryScreen.js      # View itinerary
    │   └── ProfileScreen.js        # User profile
    │
    ├── components/                  # Reusable Components
    │   ├── SearchBar.js            # Destination search with autocomplete
    │   ├── DestinationCard.js      # Destination display card
    │   ├── SectionHeader.js        # Section header with "See All"
    │   ├── TripCard.js             # Trip display card
    │   ├── QuickActionCard.js      # Quick action buttons
    │   ├── ActivityItem.js         # Activity display item
    │   └── DashboardStats.js       # Statistics cards
    │
    ├── api/                        # API Client Functions
    │   ├── destinations.js         # Destination API calls
    │   ├── trips.js                # Trip API calls
    │   └── prebuilt.js             # Prebuilt itinerary API calls
    │
    ├── hooks/                      # Custom React Hooks
    │   ├── useDestinations.js      # Popular destinations hook
    │   └── useTrips.js             # User trips management hook
    │
    └── utils/                      # Utility Functions
        ├── api.js                  # Legacy API utilities
        └── storage.js              # Local storage (legacy)
```

## 🎯 Key Features by Module

### Frontend Screens

- **HomeScreenNew**: Main dashboard with search, trending cities, quick actions
- **DiscoverScreen**: Browse all destinations and prebuilt itineraries
- **ItineraryScreen**: View trip itinerary with activities
- **CreateTripScreen**: Create new trip with destination selection
- **ProfileScreen**: User profile and settings

### Backend Services

- **OpenTripMap Service**: Global POI search and city lookup
- **Itinerary Service**: AI-powered itinerary generation (TODO: OpenAI integration)
- **Supabase**: Authentication and database

### API Endpoints

- `GET /api/destinations/popular` - Get popular destinations
- `GET /api/destinations/search?query=...` - Search destinations
- `GET /api/trips/:userId` - Get user trips
- `POST /api/trips` - Create trip
- `GET /api/prebuilt` - Get prebuilt itineraries
- `POST /api/prebuilt/generate` - Generate AI itinerary

## 🔧 Setup Instructions

1. **Backend Setup**:

   ```bash
   cd backend
   npm install
   # Configure .env with Supabase and API keys
   npm run dev
   ```

2. **Frontend Setup**:

   ```bash
   npm install
   npm start
   ```

3. **Database Setup**:
   - Create Supabase project
   - Run `backend/db/schema.sql` in Supabase SQL editor
   - Add credentials to `backend/.env`

## 📝 TODO / Next Steps

- [ ] Integrate OpenAI API for AI itinerary generation
- [ ] Add Mapbox for interactive maps
- [ ] Implement Supabase authentication
- [ ] Add user profile management
- [ ] Create trip sharing functionality
- [ ] Add photo uploads for trips
- [ ] Implement offline mode
- [ ] Add push notifications
