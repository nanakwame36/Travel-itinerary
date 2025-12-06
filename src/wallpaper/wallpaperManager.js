// src/wallpaper/wallpaperManager.js

import { getWallpaperTheme } from "./wallpaperEngine";
import { fetchWallpaper } from "./wallpaperFetcher";
import { GRADIENTS } from "./gradients";

export async function loadAdaptiveWallpaper(context) {
  const themeConfig = getWallpaperTheme(context);

  // Try HD wallpaper first
  const imageUrl = await fetchWallpaper(themeConfig.query);

  return {
    type: imageUrl ? "image" : "gradient",
    imageUrl: imageUrl || null,
    gradient: GRADIENTS[themeConfig.theme] || GRADIENTS.default,
    blur: themeConfig.blur,
    dim: themeConfig.dim,
    theme: themeConfig.theme,
  };
}

