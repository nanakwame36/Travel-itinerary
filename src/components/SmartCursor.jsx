import React, { useEffect, useState } from 'react'
import { View, StyleSheet, Platform } from 'react-native'

/**
 * Smart Cursor Component
 * Switches between ATV and Airplane cursor based on context
 */
export default function SmartCursor({ children, cursorType = 'auto' }) {
  const [currentCursor, setCurrentCursor] = useState('airplane')

  useEffect(() => {
    if (Platform.OS !== 'web') return

    // Create custom cursor styles
    const style = document.createElement('style')
    style.textContent = `
      /* Airplane Cursor */
      .cursor-airplane {
        cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"><path fill="%2314A46C" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 16 16, auto !important;
      }
      
      /* ATV Cursor */
      .cursor-atv {
        cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"><path fill="%2314A46C" d="M19 7c0-1.1-.9-2-2-2h-3c-1.1 0-2 .9-2 2v2H8c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h3c1.1 0 2-.9 2-2v-2h2v2c0 1.1.9 2 2 2h3c1.1 0 2-.9 2-2v-6c0-1.1-.9-2-2-2h-3V7zm-4 0v2h-2V7h2zm-6 4v6H8v-6h1zm8 6v-6h1v6h-1z"/></svg>') 16 16, auto !important;
      }
      
      /* Pointer cursor for clickable elements */
      .cursor-pointer {
        cursor: pointer !important;
      }
    `
    document.head.appendChild(style)

    // Smart cursor switching based on element type
    const handleMouseMove = e => {
      const target = e.target

      // Check if hovering over destination-related elements
      if (
        target.closest('.destination-card, .destination-item, [data-cursor="airplane"]')
      ) {
        setCurrentCursor('airplane')
        target.classList.add('cursor-airplane')
      }
      // Check if hovering over activity-related elements
      else if (target.closest('.activity-card, .activity-item, [data-cursor="atv"]')) {
        setCurrentCursor('atv')
        target.classList.add('cursor-atv')
      }
      // Check if hovering over clickable elements
      else if (target.closest('button, a, [role="button"], .clickable')) {
        setCurrentCursor('airplane')
        target.classList.add('cursor-airplane')
      }
      // Default
      else {
        setCurrentCursor('airplane')
      }
    }

    document.addEventListener('mousemove', handleMouseMove)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.head.removeChild(style)
    }
  }, [])

  return <View style={styles.container}>{children}</View>
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
