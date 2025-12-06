// src/wallpaper/WallpaperProvider.jsx
import React, { createContext, useEffect, useState } from "react";
import { Image, StyleSheet, View, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { loadAdaptiveWallpaper } from "./wallpaperManager";

// expo-blur is native only, provide fallback for web
let BlurView = null;
if (Platform.OS !== 'web') {
  try {
    BlurView = require('expo-blur').BlurView;
  } catch (e) {
    console.warn('[WallpaperProvider] expo-blur not available, using fallback');
  }
}

export const WallpaperContext = createContext({ wallpaper: null });

export function WallpaperProvider({ children, context }) {
  const [wallpaper, setWallpaper] = useState(null);

  useEffect(() => {
    (async () => {
      const wp = await loadAdaptiveWallpaper(context);
      setWallpaper(wp);
    })();
  }, [context]);

  return (
    <WallpaperContext.Provider value={{ wallpaper }}>
      <View style={styles.container}>

        {/* HD IMAGE WALLPAPER */}
        {wallpaper?.type === "image" && (
          <>
            <Image source={{ uri: wallpaper.imageUrl }} style={styles.image} />
            {BlurView ? (
              <BlurView intensity={wallpaper.blur} style={styles.blur} />
            ) : (
              <View style={[styles.blur, { backgroundColor: 'rgba(0,0,0,0.3)' }]} />
            )}
            <View style={[styles.dim, { opacity: wallpaper.dim }]} />
          </>
        )}

        {/* GRADIENT WALLPAPER */}
        {wallpaper?.type === "gradient" && (
          <LinearGradient 
            colors={wallpaper.gradient} 
            style={styles.gradient} 
          />
        )}

        <View style={styles.children}>{children}</View>
      </View>
    </WallpaperContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  blur: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  dim: {
    position: "absolute",
    backgroundColor: "#000",
    width: "100%",
    height: "100%",
  },
  children: { flex: 1 },
});

