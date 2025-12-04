# 🗺️ Mapbox Setup Guide

## Quick Start

1. **Get a FREE Mapbox Access Token:**
   - Go to [https://account.mapbox.com/](https://account.mapbox.com/)
   - Sign up for a free account (no credit card required!)
   - Go to "Access tokens" in your account
   - Copy your **Default Public Token** (starts with `pk.ey...`)

2. **Add Token to Your Project:**
   - Create a `.env` file in the root directory (same level as `package.json`)
   - Add this line:
     ```
     EXPO_PUBLIC_MAPBOX_TOKEN=your_token_here
     ```
   - Replace `your_token_here` with your actual token

3. **Restart Your Server:**
   ```bash
   # Stop the current server (Ctrl+C)
   # Then restart:
   npm start
   ```

## Free Tier Limits

- ✅ **50,000 map loads per month** - FREE!
- ✅ Perfect for development and small apps
- 💵 After free tier: $5 per 1,000 map loads

## Example `.env` File

```env
EXPO_PUBLIC_MAPBOX_TOKEN=pk.eyJ1IjoieW91cnVzZXJuYW1lIiwiYSI6ImNwZXJzb21ldG9rZW4ifQ.example123
```

## Troubleshooting

### Map Not Showing?

- ✅ Check that your token is in `.env` file
- ✅ Make sure token starts with `pk.ey...`
- ✅ Restart the Expo server after adding token
- ✅ Check browser console for errors

### "Invalid Token" Error?

- ✅ Make sure you copied the full token
- ✅ Token should be your **Public Token** (not Secret Token)
- ✅ Check token is active in Mapbox dashboard

### CSS Not Loading?

- ✅ The CSS is loaded automatically on web
- ✅ If map styles look wrong, clear browser cache

## Security Note

⚠️ **Never commit your `.env` file to Git!**

- The `.env` file should be in `.gitignore`
- Your token is safe to use in frontend (it's a public token)
- But don't share it publicly or commit it to repositories

## Next Steps

Once set up, the interactive globe will work on web! 🎉

- Click anywhere on the map to select a destination
- Popular destinations show as markers
- Click markers to see destination info
- Works seamlessly with your travel app!
