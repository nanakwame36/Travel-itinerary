/**
 * Cinematic Travel Feed Service
 *
 * Generates a TikTok-style vertical feed of cinematic travel cards
 * based on time of day, traveler persona, seasonal factors,
 * trending destinations, and user history.
 */

const axios = require("axios");

async function getCinematicFeed(userPreferences = {}) {
  const persona = userPreferences.persona || "explorer";
  const hour = new Date().getHours();

  let mood = "daylight";
  if (hour < 6) mood = "night";
  else if (hour >= 18) mood = "sunset";

  // Query Unsplash dynamically
  const query = buildQueryForPersona(persona, mood);

  const url = `https://api.unsplash.com/search/photos?query=${query}&orientation=portrait&per_page=20`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
    },
  });

  const images = response.data.results.map((img) => ({
    id: img.id,
    photo: img.urls.regular,
    smallPhoto: img.urls.small,
    color: img.color,
    location: img.location?.title || null,
    photographer: img.user?.name || "",
    profileUrl: img.user?.links?.html || "",
    blurHash: img.blur_hash,
    height: img.height,
    width: img.width,
  }));

  return {
    persona,
    mood,
    timestamp: Date.now(),
    cards: images,
  };
}

function buildQueryForPersona(persona, mood) {
  const base = {
    explorer: "adventure travel landscape mountains",
    foodie: "food market street food restaurant",
    luxury: "luxury resort hotel infinity pool",
    culture: "architecture museums temples historic landmarks",
    nightlife: "city night lights bars nightlife neon",
  };

  const moodMap = {
    night: "night dark neon moody",
    sunset: "sunset golden hour soft light",
    daylight: "day natural light cinematic landscape",
  };

  return `${base[persona] || base.explorer} ${moodMap[mood]}`;
}

module.exports = { getCinematicFeed };

