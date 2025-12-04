/**
 * Smooth Scroll Utilities
 * Inspired by Priority Records website smoothness
 * Provides smooth scrolling, scroll-triggered animations, and momentum scrolling
 */

import { Platform } from 'react-native'

/**
 * Initialize smooth scrolling behavior
 */
export const initSmoothScroll = () => {
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    // Add smooth scroll CSS
    const style = document.createElement('style')
    style.id = 'smooth-scroll-styles'
    style.textContent = `
      /* Smooth scrolling with momentum */
      html {
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch;
      }
      
      /* Smooth scroll for all scrollable containers */
      * {
        scroll-behavior: smooth;
      }
      
      /* Momentum scrolling for iOS */
      @supports (-webkit-overflow-scrolling: touch) {
        * {
          -webkit-overflow-scrolling: touch;
        }
      }
      
      /* Better scrollbar styling (webkit browsers) */
      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      
      ::-webkit-scrollbar-track {
        background: rgba(0, 0, 0, 0.05);
        border-radius: 4px;
      }
      
      ::-webkit-scrollbar-thumb {
        background: rgba(20, 164, 108, 0.3);
        border-radius: 4px;
        transition: background 0.2s ease;
      }
      
      ::-webkit-scrollbar-thumb:hover {
        background: rgba(20, 164, 108, 0.5);
      }
      
      /* Smooth transitions for all interactive elements */
      * {
        transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
      }
      
      /* Prevent layout shifts */
      img, video {
        content-visibility: auto;
      }
    `

    // Remove existing style if present
    const existing = document.getElementById('smooth-scroll-styles')
    if (existing) {
      existing.remove()
    }

    document.head.appendChild(style)
  }
}

/**
 * Smooth scroll to element
 */
export const smoothScrollTo = (element, offset = 0, duration = 800) => {
  if (!element) return

  if (Platform.OS === 'web') {
    const start = window.pageYOffset || document.documentElement.scrollTop
    const target = element.offsetTop - offset
    const distance = target - start
    let startTime = null

    const easeInOutCubic = t => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    }

    const animation = currentTime => {
      if (startTime === null) startTime = currentTime
      const timeElapsed = currentTime - startTime
      const progress = Math.min(timeElapsed / duration, 1)

      window.scrollTo(0, start + distance * easeInOutCubic(progress))

      if (timeElapsed < duration) {
        requestAnimationFrame(animation)
      }
    }

    requestAnimationFrame(animation)
  }
}

/**
 * Check if element is in viewport (for scroll-triggered animations)
 */
export const isInViewport = (element, threshold = 0.1) => {
  if (!element || Platform.OS !== 'web') return false

  const rect = element.getBoundingClientRect()
  const windowHeight = window.innerHeight || document.documentElement.clientHeight

  return (
    rect.top >= -windowHeight * threshold && rect.bottom <= windowHeight * (1 + threshold)
  )
}

/**
 * Setup intersection observer for scroll animations
 */
export const setupScrollAnimations = () => {
  if (Platform.OS !== 'web' || typeof IntersectionObserver === 'undefined') return

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in')
          // Optionally stop observing after animation
          // observer.unobserve(entry.target);
        }
      })
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    }
  )

  // Observe all elements with data-animate attribute
  document.querySelectorAll('[data-animate]').forEach(el => {
    observer.observe(el)
  })

  return observer
}

export default {
  initSmoothScroll,
  smoothScrollTo,
  isInViewport,
  setupScrollAnimations,
}
