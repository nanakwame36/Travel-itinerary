// src/components/TravelMap.jsx

import React from "react";
import { Platform, View, StyleSheet } from "react-native";

const isWeb = Platform.OS === "web";

let MapView, Marker, PROVIDER_GOOGLE;

// Mobile (iOS/Android)
if (!isWeb) {
  MapView = require("react-native-maps").default;
  Marker = require("react-native-maps").Marker;
  PROVIDER_GOOGLE = require("react-native-maps").PROVIDER_GOOGLE;
}

// Web fallback
let WebMap, WebMarker;
if (isWeb) {
  try {
    const mapGl = require("react-map-gl");
    WebMap = mapGl.default || mapGl.Map;
    WebMarker = mapGl.Marker;
  } catch (error) {
    console.warn("react-map-gl not available for web:", error.message);
  }
}

export default function TravelMap({ lat, lon, zoomLevel = 12, children, style }) {
  if (isWeb) {
    if (!WebMap) {
      // Fallback if react-map-gl not available
      return (
        <View style={[styles.container, style, { backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' }]}>
          {children}
        </View>
      );
    }

    return (
      <WebMap
        initialViewState={{
          longitude: lon,
          latitude: lat,
          zoom: zoomLevel,
        }}
        mapStyle="https://api.maptiler.com/maps/streets/style.json?key=free"
        style={{ width: "100%", height: "100%" }}
      >
        {children}
      </WebMap>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        zoomEnabled
        pitchEnabled
        rotateEnabled
      >
        {children}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});

