# A13 Part 6 - Usage Guide

## 🗺️ TravelMap Component

### Basic Usage

```jsx
import TravelMap from '../components/TravelMap'

<TravelMap lat={40.7128} lon={-74.0060} zoomLevel={12}>
  {/* Markers, routes, etc. */}
</TravelMap>
```

### With Animated Pulsing Marker

```jsx
import TravelMap from '../components/TravelMap'
import { usePulseMarker } from '../motion/usePulseMarker'
import { Marker } from 'react-native-maps'
import Animated from 'react-native-reanimated'

const pulse = usePulseMarker()

<TravelMap lat={40.7128} lon={-74.0060}>
  <Marker coordinate={{ latitude: 40.7128, longitude: -74.0060 }}>
    <Animated.View style={[styles.markerOuter, pulse]}>
      <View style={styles.markerInner} />
    </Animated.View>
  </Marker>
</TravelMap>
```

### With Animated Route (Polyline)

```jsx
import TravelMap from '../components/TravelMap'
import { Polyline } from 'react-native-maps'
import { AnimatedRoute } from '../motion/useAnimatedRoute'

const routeCoordinates = [
  { latitude: 40.7128, longitude: -74.0060 },
  { latitude: 40.7580, longitude: -73.9855 },
  { latitude: 40.7489, longitude: -73.9680 },
]

<TravelMap lat={40.7128} lon={-74.0060}>
  <Polyline
    coordinates={routeCoordinates}
    strokeColor="dodgerblue"
    strokeWidth={4}
  />
</TravelMap>
```

### With Cluster Animation

```jsx
import TravelMap from '../components/TravelMap'
import { useClusterAnimation } from '../motion/useClusterAnimation'
import Animated from 'react-native-reanimated'

const cluster = useClusterAnimation(itemCount)

<TravelMap lat={40.7128} lon={-74.0060}>
  <Marker coordinate={{ latitude: 40.7128, longitude: -74.0060 }}>
    <Animated.View style={[styles.cluster, cluster.style]}>
      <Text>{itemCount}</Text>
    </Animated.View>
  </Marker>
</TravelMap>
```

## 📱 Platform Support

### iOS
- Uses Apple Maps (free, no API key needed)
- Full feature support
- Native performance

### Android
- Uses Google Maps (free for basic usage)
- Full feature support
- Native performance

### Web
- Uses react-map-gl with MapTiler (free tier)
- Full feature support
- Requires react-map-gl package

## 🎨 Styling Examples

### Custom Marker Styles

```jsx
const styles = StyleSheet.create({
  markerOuter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4A90E2',
  },
  cluster: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
})
```

## 🔄 Integration with A13 Part 6 Features

All A13 Part 6 features work seamlessly with TravelMap:

- ✅ **Pulsing Markers** - Use `usePulseMarker()` hook
- ✅ **Cluster Animations** - Use `useClusterAnimation()` hook
- ✅ **Animated Routes** - Use `Polyline` from react-native-maps
- ✅ **Bottom Sheet** - Can overlay on map
- ✅ **Look Around** - Can be used in map detail views

## 💡 Tips

1. **Performance**: Use `initialRegion` for static maps, `region` for dynamic updates
2. **Web**: MapTiler free tier is generous for development
3. **Mobile**: Apple Maps (iOS) and Google Maps (Android) are free for basic usage
4. **Animations**: All motion hooks respect device performance automatically

