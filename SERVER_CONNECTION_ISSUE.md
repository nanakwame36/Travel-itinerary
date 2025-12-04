# 🔌 Server Connection Issue

## Problem

Frontend is getting `ERR_CONNECTION_REFUSED` when trying to connect to:

```
http://192.168.4.31:3000/api/destinations/search-destination
```

## Possible Causes

1. **Server not running** - The server process might have stopped
2. **Wrong IP address** - Frontend is using `192.168.4.31` but server might be on a different IP
3. **Firewall blocking** - Windows Firewall might be blocking port 3000
4. **Server crashed** - Check backend terminal for error messages

## Solutions

### 1. Verify Server is Running

Check your backend terminal where you ran `npm start`. You should see:

```
🚀 Server running on http://0.0.0.0:3000
```

If you don't see this, the server isn't running. Start it with:

```powershell
cd backend
npm start
```

### 2. Check Server IP Address

The frontend is configured to use `192.168.4.31:3000`. Verify this is your computer's IP:

```powershell
# Get your IP address
ipconfig | findstr IPv4
```

If your IP is different, update the frontend config:

- Set `EXPO_PUBLIC_API_BASE_URL=http://YOUR_IP:3000/api` in `.env` or app config
- Or change it in `src/utils/apiConfig.js`

### 3. Check Firewall

Windows Firewall might be blocking port 3000. Allow it:

```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "Node.js Server" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

### 4. Test Server Directly

Open a browser and go to:

```
http://localhost:3000/api/health
```

You should see:

```json
{ "status": "OK", "message": "Travel Itinerary API is running" }
```

If this works, the server is running but might not be accessible from other devices.

---

## Quick Fix

1. **Check backend terminal** - Is the server still running?
2. **Restart server** if needed:
   ```powershell
   cd backend
   npm start
   ```
3. **Verify IP address** matches `192.168.4.31`
4. **Test in browser**: `http://localhost:3000/api/health`
