# ⚡ Quick Fix: Server Not Running

## Problem

The server is not accessible on port 3000. The connection is being refused.

## Solution

### Step 1: Check Your Backend Terminal

Look at the terminal where you ran `npm start`.

**If you see:**

```
🚀 Server running on http://0.0.0.0:3000
```

✅ Server is running - skip to Step 3

**If you see an error or nothing:**
❌ Server stopped - go to Step 2

### Step 2: Restart the Server

1. **Stop any running server:**
   - Press `Ctrl + C` in the backend terminal
   - Or run: `Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`

2. **Start the server:**

   ```powershell
   cd backend
   npm start
   ```

3. **Wait for this message:**
   ```
   🚀 Server running on http://0.0.0.0:3000
   ```

### Step 3: Verify It's Working

Open a browser and go to:

```
http://localhost:3000/api/health
```

You should see:

```json
{ "status": "OK", "message": "Travel Itinerary API is running" }
```

### Step 4: Test in Your App

Once the server is running and accessible at `http://localhost:3000/api/health`, try your app again.

---

**The server must be running for the app to work!**
