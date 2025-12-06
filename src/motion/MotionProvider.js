// src/motion/MotionProvider.js

import React, { createContext, useContext, useState, useEffect } from "react";
import { Platform } from "react-native";

const MotionContext = createContext(null);

export function MotionProvider({ children }) {
  const [reduceMotion, setReduceMotion] = useState(false);

  // Expo Go cannot run full Reanimated; we must fallback
  const expoGo = Platform.OS === "web" ? false : global.ExpoGo;

  useEffect(() => {
    if (expoGo) {
      console.warn("[MotionProvider] Expo Go detected — using fallback motion mode");
      setReduceMotion(true);
    }
  }, [expoGo]);

  return (
    <MotionContext.Provider
      value={{
        reduceMotion,
        parallaxStrength: reduceMotion ? 0 : 0.3,
        tiltStrength: reduceMotion ? 0 : 0.08,
        springConfig: {
          damping: 18,
          stiffness: 140,
        },
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  return useContext(MotionContext);
}


