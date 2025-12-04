// src/theme/moodEngine.js
export function getTimeMood() {
  const hour = new Date().getHours()

  if (hour >= 5 && hour < 11) return 'sunrise' // soft warm
  if (hour >= 11 && hour < 17) return 'day' // bright
  if (hour >= 17 && hour < 21) return 'sunset' // warm neon
  return 'night' // neon glow
}

export function moodToGradient(mood) {
  switch (mood) {
    case 'sunrise':
      return ['#1A1A1D', '#3A2E1A']
    case 'day':
      return ['#1A1A1D', '#1A1A1D']
    case 'sunset':
      return ['#1A1A1D', '#402A16']
    case 'night':
    default:
      return ['#0B0B0D', '#1A1A1D']
  }
}

