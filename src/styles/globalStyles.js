/**
 * Global Interactive Styles
 * Adds modern, interactive feel to the app
 */
import { Platform } from 'react-native'

export const interactiveStyles = {
  // Hover effects for web
  hoverable:
    Platform.OS === 'web'
      ? {
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }
      : {},

  // Clickable card hover
  cardHover:
    Platform.OS === 'web'
      ? {
          ':hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
          },
        }
      : {},

  // Button hover
  buttonHover:
    Platform.OS === 'web'
      ? {
          ':hover': {
            transform: 'scale(1.02)',
            boxShadow: '0 8px 24px rgba(20, 164, 108, 0.4)',
          },
          ':active': {
            transform: 'scale(0.98)',
          },
        }
      : {},

  // Input focus
  inputFocus:
    Platform.OS === 'web'
      ? {
          ':focus': {
            outline: 'none',
            borderColor: '#D4B5A0', // Pink beige
            boxShadow: '0 0 0 4px rgba(20, 164, 108, 0.1)',
          },
        }
      : {},
}

// Add global CSS for web
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = `
    /* Global interactive styles */
    * {
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    
    /* Ultra-smooth scrolling with momentum (Priority Records style) */
    html {
      scroll-behavior: smooth;
      -webkit-overflow-scrolling: touch;
      scroll-padding-top: 80px;
    }
    
    /* Smooth scroll for all containers */
    * {
      scroll-behavior: smooth;
    }
    
    /* Momentum scrolling for iOS */
    @supports (-webkit-overflow-scrolling: touch) {
      * {
        -webkit-overflow-scrolling: touch;
      }
    }
    
    /* Better scrollbar styling */
    ::-webkit-scrollbar {
      width: 10px;
      height: 10px;
    }
    
    ::-webkit-scrollbar-track {
      background: rgba(0, 0, 0, 0.03);
      border-radius: 5px;
    }
    
    ::-webkit-scrollbar-thumb {
      background: rgba(20, 164, 108, 0.25);
      border-radius: 5px;
      transition: background 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(20, 164, 108, 0.45);
    }
    
    /* Scroll-triggered animations */
    [data-animate] {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1),
                  transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    [data-animate].animate-in {
      opacity: 1;
      transform: translateY(0);
    }
    
    /* Smooth transitions for all elements */
    * {
      transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    /* Better text rendering */
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
      text-rendering: optimizeLegibility;
    }
    
    /* Interactive cards with ultra-smooth transitions - EXCLUDE hamburger button */
    [data-interactive="true"]:not([data-hamburger-button="true"]):not(.hamburger-button) {
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"><path fill="%2314A46C" stroke="%23FFFFFF" stroke-width="1.5" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 16 16, pointer !important;
      will-change: transform, box-shadow;
    }
    
    [data-interactive="true"]:not([data-hamburger-button="true"]):not(.hamburger-button):hover {
      transform: translateY(-6px) scale(1.02);
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.15);
      cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24"><path fill="%2314A46C" stroke="%23FFFFFF" stroke-width="2" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 18 18, pointer !important;
    }
    
    /* Interactive buttons with smooth transitions */
    [data-button="true"]:not([data-hamburger-button="true"]) {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: default !important;
      will-change: transform;
    }
    
    [data-button="true"]:not([data-hamburger-button="true"]):hover {
      transform: scale(1.05) translateY(-2px);
      box-shadow: 0 8px 24px rgba(20, 164, 108, 0.35);
      cursor: default !important;
    }
    
    [data-button="true"]:not([data-hamburger-button="true"]):active {
      transform: scale(0.97) translateY(0);
      transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
      cursor: default !important;
    }
    
    /* Hamburger button - EXCLUDE from custom cursor, use regular cursor */
    .hamburger-button,
    [data-hamburger-button="true"],
    [data-hamburger-button="true"][data-button="true"] {
      cursor: default !important;
      pointer-events: auto !important;
    }
    
    .hamburger-button:hover,
    [data-hamburger-button="true"]:hover,
    [data-hamburger-button="true"][data-button="true"]:hover {
      cursor: default !important;
    }
    
    .hamburger-button:active,
    [data-hamburger-button="true"]:active,
    [data-hamburger-button="true"][data-button="true"]:active {
      cursor: default !important;
    }
    
    /* Smooth focus transitions */
    input, textarea, select {
      transition: all 0.2s ease;
    }
    
    /* Input container focus styles */
    [data-destination-input] {
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    [data-destination-input]:focus-within {
      border-color: #D4B5A0 !important; /* Pink beige */
      background-color: #FFFFFF !important;
      box-shadow: 0 0 0 3px rgba(20, 164, 108, 0.1) !important;
    }
    
    /* Suggestions container positioning */
    [data-suggestions-container] {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      margin-top: 4px;
      z-index: 10000;
    }
    
    /* Better selection */
    ::selection {
      background-color: rgba(20, 164, 108, 0.2);
      color: #1A1A1A;
    }
    
    /* Hamburger button - regular cursor and always clickable - MAXIMUM PRIORITY */
    .hamburger-button,
    [data-hamburger-button="true"],
    [data-hamburger-button="true"] *,
    [data-hamburger-button="true"] svg,
    [data-hamburger-button="true"] path,
    [data-hamburger-button="true"] button {
      cursor: default !important;
      pointer-events: auto !important;
      user-select: none !important;
      -webkit-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      z-index: 100003 !important;
      position: relative !important;
    }
    
    .hamburger-button:hover,
    [data-hamburger-button="true"]:hover,
    [data-hamburger-button="true"]:hover *,
    [data-hamburger-button="true"]:hover svg,
    [data-hamburger-button="true"]:hover path {
      cursor: default !important;
      pointer-events: auto !important;
    }
    
    .hamburger-button:active,
    [data-hamburger-button="true"]:active,
    [data-hamburger-button="true"]:active *,
    [data-hamburger-button="true"]:active svg,
    [data-hamburger-button="true"]:active path {
      cursor: default !important;
      pointer-events: auto !important;
    }
    
    /* Override any custom cursor styles for hamburger button - FORCE default cursor */
    .hamburger-button *,
    [data-hamburger-button="true"] *,
    .hamburger-button svg,
    [data-hamburger-button="true"] svg,
    .hamburger-button path,
    [data-hamburger-button="true"] path,
    .hamburger-button i,
    [data-hamburger-button="true"] i {
      cursor: default !important;
      pointer-events: none !important; /* Children don't capture events */
    }
    
    /* Ensure header container doesn't block */
    [data-header-container="true"] {
      pointer-events: auto !important;
      z-index: 99999 !important;
      cursor: default !important; /* Default cursor for header container */
    }
    
    [data-header-container="true"] * {
      cursor: default !important; /* Force default cursor on all children */
    }
    
    [data-header-container="true"] [data-hamburger-button="true"] {
      pointer-events: auto !important;
      z-index: 100003 !important;
      cursor: default !important;
    }
    
    /* Right section - force default cursor */
    [data-right-section="true"] {
      cursor: default !important;
    }
    
    [data-right-section="true"] * {
      cursor: default !important;
    }
    
    /* Override any parent element that might have custom cursor */
    [data-header-container="true"] [data-right-section="true"] {
      cursor: default !important;
    }
    
    [data-header-container="true"] [data-right-section="true"] * {
      cursor: default !important;
    }
    
    /* Override the data-button cursor for hamburger specifically - HIGHEST PRIORITY */
    [data-hamburger-button="true"][data-button="true"],
    [data-hamburger-button="true"][data-button="true"] *,
    [data-hamburger-button="true"][data-button="true"] svg,
    [data-hamburger-button="true"][data-button="true"] path {
      cursor: default !important;
    }
    
    [data-hamburger-button="true"][data-button="true"]:hover,
    [data-hamburger-button="true"][data-button="true"]:hover *,
    [data-hamburger-button="true"][data-button="true"]:hover svg,
    [data-hamburger-button="true"][data-button="true"]:hover path {
      cursor: default !important;
    }
    
    [data-hamburger-button="true"][data-button="true"]:active,
    [data-hamburger-button="true"][data-button="true"]:active *,
    [data-hamburger-button="true"][data-button="true"]:active svg,
    [data-hamburger-button="true"][data-button="true"]:active path {
      cursor: default !important;
    }
    
    /* FINAL OVERRIDE - This must come last to override everything */
    .hamburger-button,
    [data-hamburger-button="true"] {
      cursor: default !important;
    }
    
    .hamburger-button:hover,
    [data-hamburger-button="true"]:hover {
      cursor: default !important;
    }
    
    .hamburger-button:active,
    [data-hamburger-button="true"]:active {
      cursor: default !important;
    }
    
    /* NUCLEAR OPTION: Remove custom cursor from entire header area */
    [data-header-container="true"],
    [data-header-container="true"] *,
    [data-right-section="true"],
    [data-right-section="true"] * {
      cursor: default !important;
    }
    
    /* Override any data-interactive or data-button cursor in header */
    [data-header-container="true"] [data-interactive="true"],
    [data-header-container="true"] [data-button="true"] {
      cursor: default !important;
    }
    
    /* EXCEPT for the hamburger button which should definitely be default */
    [data-header-container="true"] [data-hamburger-button="true"],
    [data-header-container="true"] [data-hamburger-button="true"] * {
      cursor: default !important;
    }
  `
  document.head.appendChild(style)
}

export default interactiveStyles
