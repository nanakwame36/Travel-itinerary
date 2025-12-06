// src/motion/motionProfiler.js

import { Platform } from "react-native";
import * as Device from "expo-device";

export function getMotionProfile() {
  // Detect low-end devices
  const isLowEnd =
    (Device.totalMemory && Device.totalMemory < 3000000000) || // < 3GB RAM
    Device.modelName?.includes("Moto") ||
    Device.modelName?.includes("Galaxy A") ||
    Device.modelName?.includes("Redmi") ||
    Device.modelName?.includes("Galaxy J") ||
    Device.modelName?.includes("Huawei Y");

  return {
    isLowEnd,
    scale: isLowEnd ? 0.6 : 1.0, // reduces animation intensity
    durationFactor: isLowEnd ? 1.4 : 1.0, // slows animations slightly for cheap phones
    parallaxFactor: isLowEnd ? 0.25 : 0.4,
    tiltIntensity: isLowEnd ? 3 : 6, // less tilt on low-end devices
    springDamping: isLowEnd ? 20 : 14, // more damping on low-end
    springStiffness: isLowEnd ? 140 : 180, // less stiffness on low-end
  };
}

