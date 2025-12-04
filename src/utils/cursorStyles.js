/**
 * Consistent Cursor System
 * Airplane cursor for all interactive elements
 */

/**
 * Initialize consistent cursor system
 */
export const initSmartCursor = () => {
  if (typeof document === 'undefined') return

  const style = document.createElement('style')
  style.id = 'smart-cursor-styles'
  style.textContent = `
    /* Airplane Cursor - Consistent for all interactive elements */
    * {
      cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24"><path fill="%2314A46C" stroke="%23FFFFFF" stroke-width="1.5" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 14 14, auto !important;
    }
    
    /* All interactive elements use airplane cursor */
    button,
    a,
    [role="button"],
    .clickable,
    .destination-card,
    .activity-card,
    .destination-item,
    .activity-item,
    input,
    textarea,
    select,
    [data-cursor],
    [data-interactive="true"],
    [data-button="true"] {
      cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"><path fill="%2314A46C" stroke="%23FFFFFF" stroke-width="1.5" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 16 16, pointer !important;
    }
    
    /* Hover state - slightly larger */
    button:hover,
    a:hover,
    [role="button"]:hover,
    .clickable:hover,
    .destination-card:hover,
    .activity-card:hover,
    .destination-item:hover,
    .activity-item:hover,
    input:hover,
    textarea:hover,
    select:hover,
    [data-cursor]:hover,
    [data-interactive="true"]:hover,
    [data-button="true"]:hover {
      cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24"><path fill="%2314A46C" stroke="%23FFFFFF" stroke-width="2" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 18 18, pointer !important;
    }
    
    /* Active/pressed state */
    button:active,
    a:active,
    [role="button"]:active,
    .clickable:active {
      cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24"><path fill="%230F8A5A" stroke="%23FFFFFF" stroke-width="1.5" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>') 15 15, pointer !important;
    }
    
    /* Text selection - keep default */
    ::selection {
      cursor: text !important;
    }
    
    /* Disabled elements - default cursor */
    button:disabled,
    input:disabled,
    textarea:disabled,
    select:disabled,
    [disabled] {
      cursor: not-allowed !important;
    }
  `

  // Remove existing style if present
  const existing = document.getElementById('smart-cursor-styles')
  if (existing) {
    existing.remove()
  }

  document.head.appendChild(style)
}

/**
 * Apply cursor to element (for programmatic use)
 */
export const applyCursor = (element, type = 'airplane') => {
  if (typeof document === 'undefined' || !element) return
  element.setAttribute('data-cursor', 'airplane')
  element.classList.add('clickable')
}

/**
 * Remove cursor from element
 */
export const removeCursor = element => {
  if (typeof document === 'undefined' || !element) return
  element.removeAttribute('data-cursor')
  element.classList.remove('clickable')
}

/**
 * Set cursor type (kept for compatibility, but always uses airplane)
 */
export const setCursorType = (element, type = 'airplane') => {
  if (typeof document === 'undefined' || !element) return
  element.setAttribute('data-cursor', 'airplane')
  element.classList.add('clickable')
}
