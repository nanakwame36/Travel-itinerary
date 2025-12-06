// src/wallpaper/wallpaperImageInspector.js

import * as ImageManipulator from "expo-image-manipulator";

export async function analyzeWallpaper(uri) {
  try {
    // Downscale image for analysis (fast)
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 50, height: 50 } }],
      { base64: true }
    );

    const base64 = result.base64;
    const brightness = getBrightness(base64);
    const dominant = getDominantColor(base64);

    return {
      brightness,                // 0 → dark, 1 → bright
      dominantColor: dominant,
      uiMode: brightness < 0.45 ? "light-text" : "dark-text",
      buttonStyle: brightness < 0.45 ? "solid" : "outline",
      cardStyle: brightness < 0.45 ? "glass-dark" : "glass-light",
    };
  } catch (err) {
    console.warn("[WallpaperInspector] Failed to analyze image:", err);
    return {
      brightness: 0.5,
      uiMode: "dark-text",
      buttonStyle: "outline",
      cardStyle: "glass-light",
    };
  }
}

function getBrightness(base64) {
  // Rough estimation by sampling RGB averages
  let sum = 0;
  let count = 0;

  for (let i = 0; i < base64.length; i += 4) {
    const byteVal = base64.charCodeAt(i);
    sum += byteVal;
    count++;
  }

  return Math.min(1, Math.max(0, sum / (count * 255)));
}

function getDominantColor(base64) {
  return "#999"; // placeholder until full histogram added
}


