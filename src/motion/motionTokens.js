export const Motion = {
  durations: {
    fast: 120,
    medium: 180,
    slow: 260,
  },
  easing: {
    standard: [0.2, 0.0, 0.0, 1.0],
    decel: [0.05, 0.7, 0.1, 1.0],
    accel: [0.4, 0.0, 1.0, 1.0],
  },
  physics: {
    softSpring: { damping: 18, stiffness: 120 },
    snappy: { damping: 14, stiffness: 180 },
    floaty: { damping: 12, stiffness: 80 },
  }
};


