# Travel Itinerary Planner

A beautiful and intuitive mobile app for planning and managing your travel itineraries. Built with React Native and Expo.

## Features

- ✈️ **Create Multiple Trips** - Organize all your travel plans in one place
- 📍 **Destination Management** - Add destinations with start and end dates
- 📅 **Activity Planning** - Add activities with dates, times, and locations
- 📝 **Notes** - Keep important notes for each trip
- 💾 **Local Storage** - All data is saved locally on your device
- 🎨 **Modern UI** - Clean and user-friendly interface

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (will be installed automatically)

### Installation

1. Install dependencies:

```bash
npm install
```

2. Start the Expo development server:

```bash
npm start
```

3. Run on your device:
   - **iOS**: Press `i` in the terminal or scan the QR code with the Expo Go app
   - **Android**: Press `a` in the terminal or scan the QR code with the Expo Go app
   - **Web**: Press `w` in the terminal

### Using Expo Go App

1. Download the Expo Go app on your phone:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan the QR code shown in your terminal with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

## Project Structure

```
travel-itinerary-planner/
├── App.js                 # Main app component with navigation
├── src/
│   ├── screens/           # Screen components
│   │   ├── HomeScreen.js
│   │   ├── TripDetailScreen.js
│   │   ├── CreateTripScreen.js
│   │   └── AddActivityScreen.js
│   ├── components/        # Reusable components
│   │   ├── TripCard.js
│   │   └── ActivityItem.js
│   └── utils/             # Utility functions
│       └── storage.js
└── package.json
```

## Usage

1. **Create a Trip**: Tap the "+" button on the home screen to create a new trip
2. **View Trip Details**: Tap on any trip card to see details and activities
3. **Add Activities**: In the trip details screen, tap "Add Activity" to plan your itinerary
4. **Delete Items**: Long press or use delete buttons to remove trips or activities

## Future Enhancements

- [ ] Date picker component for better date selection
- [ ] Map integration for locations
- [ ] Share itineraries with friends
- [ ] Export to PDF
- [ ] Weather integration
- [ ] Budget tracking
- [ ] Photo attachments
- [ ] Offline maps

## Technologies Used

- React Native
- Expo
- React Navigation
- AsyncStorage
- Expo Vector Icons

## License

MIT
