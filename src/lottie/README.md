# Lottie Animations

This directory contains Lottie animation files for micro-interactions.

## Required Files

Add these Lottie JSON files when available:

- `success.json` - Success animation for completed actions
- `tap.json` - Tap feedback animation
- `loading_breath.json` - Subtle loading animation
- `wave_pulse.json` - Search bar pulse animation

## Usage

```jsx
import LottieView from "lottie-react-native";

{isLoading && (
  <LottieView
    source={require("../lottie/loading_breath.json")}
    autoPlay
    loop
    style={{ width: 32, height: 32 }}
  />
)}
```

## Installation

Make sure `lottie-react-native` is installed:

```bash
npm install lottie-react-native
```

## Note

These animations are micro, subtle, and professional — no childish effects.


