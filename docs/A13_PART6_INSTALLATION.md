# A13 Part 6 - Installation Guide

## 📦 Required Packages

### 1. React Native Maps (Already Installed ✅)

The project already has `react-native-maps` installed, which we'll use with free tile providers.

**Why react-native-maps?**
- ✅ Already in your dependencies
- ✅ Works on iOS, Android, and Web (with react-map-gl)
- ✅ Can use free OpenStreetMap tiles
- ✅ No additional installation needed

### 2. React Native SVG (For Animated Routes)

Check if already installed:
```bash
npm list react-native-svg
```

If not installed:
```bash
npm install react-native-svg
```

**Note:** This is likely already in your dependencies for other features.

### 3. Optional: Shared Element Transitions

```bash
npm install react-navigation-shared-element
```

Only needed if you want shared element transitions between screens.

## 🔧 Environment Setup

### Add Map Style URL

Add to your `.env` file or `app.json`:

```env
EXPO_PUBLIC_MAP_STYLE="https://tiles.stadiamaps.com/styles/alidade_smooth.json?api_key=free"
```

**Free Map Tile Providers:**
- **Stadia Maps** (default) - Free tier, no credit card required
- **OpenStreetMap** - Completely free, community-driven
- **MapTiler** - Free tier available

### Alternative Map Styles

You can use different map styles:

```env
# Stadia Maps (Smooth)
EXPO_PUBLIC_MAP_STYLE="https://tiles.stadiamaps.com/styles/alidade_smooth.json?api_key=free"

# Stadia Maps (Dark)
EXPO_PUBLIC_MAP_STYLE="https://tiles.stadiamaps.com/styles/alidade_smooth_dark.json?api_key=free"

# OpenStreetMap (via MapTiler)
EXPO_PUBLIC_MAP_STYLE="https://api.maptiler.com/maps/basic/style.json?key=YOUR_KEY"
```

## 🚀 After Installation

### 1. No Rebuild Needed! ✅

Since `react-native-maps` is already installed, no rebuild is required. The component will work immediately.

### 2. Optional: Custom Tile Provider

For completely free maps without any provider fees, you can configure OpenStreetMap tiles. This requires additional native configuration but is optional.

## ✅ Verification

### Test Map Component

```jsx
import TravelMap from './src/components/TravelMap'

<TravelMap lat={40.7128} lon={-74.0060}>
  {/* Should show map */}
</TravelMap>
```

### Test Pulsing Marker

```jsx
import { usePulseMarker } from './src/motion/usePulseMarker'

const pulse = usePulseMarker()
// Should see pulsing animation
```

## 🐛 Troubleshooting

### Map Not Showing

1. **Verify react-native-maps installation:**
   ```bash
   npm list react-native-maps
   ```

2. **Check if native modules are linked:**
   - For Expo: Should work automatically
   - For bare React Native: May need to rebuild

3. **On iOS:** May need to add map permissions to Info.plist

### SVG Not Working

1. **Check installation:**
   ```bash
   npm list react-native-svg
   ```

2. **Install if missing:**
   ```bash
   npm install react-native-svg
   ```

3. **Rebuild native app**

### Web Compatibility

MapLibre may not work on web. The `TravelMap` component includes a web fallback that shows a placeholder.

For web maps, consider using:
- `react-map-gl` (already in dependencies)
- Google Maps (requires API key)
- Leaflet (free alternative)

## 📝 Notes

- **No Credit Card Required** - Stadia Maps free tier works without payment
- **No Usage Limits** - Free tier is generous for development
- **Production Ready** - Can upgrade to paid tier if needed later
- **Privacy Friendly** - Open-source, no tracking

