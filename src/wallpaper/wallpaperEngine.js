// src/wallpaper/wallpaperEngine.js

export function getWallpaperTheme({
  timeOfDay,
  weather,
  tripType,
  destination,
  signal,
}) {
  // 1️⃣ SIGNAL-BASED THEMES — highest priority
  if (signal) {
    if (signal.type === "pacing") {
      return { theme: "alert-fast", query: "busy city rush hour motion blur", blur: 18, dim: 0.35 };
    }
    if (signal.type === "food") {
      return { theme: "cozy-warm", query: "restaurant interior warm moody", blur: 8, dim: 0.25 };
    }
    if (signal.type === "weather") {
      return { theme: "rainy-cozy", query: "rain window aesthetic moody dark", blur: 12, dim: 0.3 };
    }
  }

  // 2️⃣ WEATHER OVERRIDES
  if (weather === "rain") {
    return { theme: "rainy-cozy", query: "rain reflections cinematic moody city", blur: 12, dim: 0.25 };
  }
  if (weather === "snow") {
    return { theme: "snow-clean", query: "snow mountain cold blue minimal", blur: 4, dim: 0.12 };
  }

  // 3️⃣ TIME OF DAY
  if (timeOfDay === "morning") {
    return { theme: "morning-soft", query: "soft sunrise warm calm", blur: 5, dim: 0.15 };
  }
  if (timeOfDay === "afternoon") {
    return { theme: "bright-day", query: "sunny sky city aerial vibrant", blur: 2, dim: 0.10 };
  }
  if (timeOfDay === "evening") {
    return { theme: "evening-gold", query: "golden hour sunset cinematic", blur: 6, dim: 0.2 };
  }
  if (timeOfDay === "night") {
    return { theme: "night-neon", query: "night neon city noir", blur: 10, dim: 0.35 };
  }

  // 4️⃣ TRIP TYPE
  if (tripType === "leisure") {
    return { theme: "warm-leisure", query: "beach travel warm pastel", blur: 3, dim: 0.15 };
  }
  if (tripType === "business") {
    return { theme: "business-focus", query: "office skyscraper minimal dark blue", blur: 5, dim: 0.25 };
  }

  // 5️⃣ DESTINATION-BASED (A11 NEW)
  if (destination) {
    return {
      theme: "destination",
      query: `${destination} travel photography aerial cityscape cinematic`,
      blur: 4,
      dim: 0.18,
    };
  }

  // Fallback
  return { theme: "default", query: "minimal gradient soft", blur: 6, dim: 0.2 };
}

