import { useContext } from "react"
import { MotionContext } from "../providers/MotionProvider"

export default function useAdaptiveMotion() {
  const context = useContext(MotionContext)
  
  // Safety check: return default profile if context is undefined
  if (!context) {
    return {
      mood: "balanced",
      motionProfile: {
        parallax: 0.8,
        animationSpeed: 1,
        glowIntensity: 1,
      },
    }
  }
  
  return context
}


