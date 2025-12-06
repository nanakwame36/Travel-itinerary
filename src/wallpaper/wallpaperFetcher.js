// src/wallpaper/wallpaperFetcher.js
import { UNSPLASH_ACCESS_KEY } from '@env';

export async function fetchWallpaper(query) {
  try {
    const url = `https://api.unsplash.com/photos/random?query=${encodeURIComponent(
      query
    )}&orientation=landscape&content_filter=high&client_id=${UNSPLASH_ACCESS_KEY}`;

    const res = await fetch(url);
    const json = await res.json();

    return json?.urls?.regular || null;
  } catch (err) {
    console.warn("[WallpaperFetcher] Failed to fetch Unsplash:", err);
    return null;
  }
}

