// src/utils/unsplash.js

import { UNSPLASH_ACCESS_KEY } from '@env'

const FALLBACKS = {
  travel: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
  city: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d',
  beach: 'https://images.unsplash.com/photo-1493558103817-58b2924bce98',
  food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836',
  nightlife: 'https://images.unsplash.com/photo-1515169067865-5387ec356754',
  nature: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
  unknown: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
}

const CATEGORY_MAP = {
  romantic: 'romantic travel couple',
  adventure: 'adventure hiking mountains',
  luxury: 'luxury travel hotel',
  beach: 'beach ocean',
  desert: 'desert dunes',
  nightlife: 'nightlife city lights',
  food: 'restaurant dining',
  culture: 'museum architecture',
  default: 'travel destination',
}

export async function getUnsplashImage(query = 'travel') {
  try {
    if (!UNSPLASH_ACCESS_KEY) {
      console.warn('Unsplash key missing. Using fallback.')
      return FALLBACKS.travel
    }

    const mappedQuery = CATEGORY_MAP[query] || query || CATEGORY_MAP.default

    const url = `https://api.unsplash.com/photos/random?query=${encodeURIComponent(
      mappedQuery
    )}&orientation=landscape&content_filter=high&client_id=${UNSPLASH_ACCESS_KEY}`

    const res = await fetch(url)
    const json = await res.json()

    if (json?.urls?.regular) return json.urls.regular

    return FALLBACKS.travel
  } catch (e) {
    console.warn('Unsplash API failed, using fallback.', e)
    return FALLBACKS.travel
  }
}

/**
 * Image fallback handler for Image components
 */
export function handleImageError(setSource, category = 'travel') {
  return () => {
    const fallback =
      FALLBACKS[category] || FALLBACKS.travel || FALLBACKS.unknown
    setSource({ uri: fallback })
  }
}

