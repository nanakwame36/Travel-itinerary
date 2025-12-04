# Testing Introduction Modals

## Production Behavior

- ✅ **Shows only once** per screen (Wishlist, Trips, Messages, Profile)
- ✅ User must click **"Got it"** to dismiss
- ✅ Cannot be closed by clicking outside or back button
- ✅ Preferences stored in localStorage/AsyncStorage

## Development Testing

### Quick Reset (Browser Console)

Open browser console and run:

```javascript
resetAllIntroductions()
```

This will:

- Clear all introduction flags
- Reload the page
- Show all introductions again on next visit

### Manual Reset (Browser Console)

To reset a specific screen:

```javascript
// Reset Wishlist introduction
localStorage.removeItem('intro_shown_wishlist')

// Reset Trips introduction
localStorage.removeItem('intro_shown_trips')

// Reset Messages introduction
localStorage.removeItem('intro_shown_messages')

// Reset Profile introduction
localStorage.removeItem('intro_shown_profile')

// Then reload the page
window.location.reload()
```

### Check Current Status

```javascript
// See all introduction flags
Object.keys(localStorage).filter(k => k.startsWith('intro_shown_'))
```

## Screens with Introductions

1. **Wishlist** (`intro_shown_wishlist`)
   - Explains saving activities and destinations

2. **Trips** (`intro_shown_trips`)
   - Explains viewing and managing trips

3. **Messages** (`intro_shown_messages`)
   - Explains notifications and communications

4. **Profile** (`intro_shown_profile`)
   - Explains account management

## Notes

- In production builds, `resetAllIntroductions()` is not available
- Introductions are stored per screen, so each screen tracks independently
- The modal cannot be dismissed without clicking "Got it"
