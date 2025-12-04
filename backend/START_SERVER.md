# 🚀 How to Start the Backend Server

## Step 1: Stop Any Running Server

If you see `EADDRINUSE` error, stop the process using port 3000:

```powershell
# Find process using port 3000
Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess

# Stop it (replace PID with the number from above)
Stop-Process -Id <PID> -Force
```

Or use this one-liner:

```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
```

## Step 2: Start the Server

```powershell
cd backend
npm start
```

## Step 3: Verify It Started

You should see:

```
🔑 API Key Status:
  Yelp API Key: ✅ Loaded (128 chars)
  Eventbrite API Key: ✅ Loaded (18 chars)

🚀 Server running on http://0.0.0.0:3000
```

## Step 4: Test

In a **new terminal**, run:

```powershell
cd backend
node test-new-york-ranking.js
node test-yelp-with-nyc.js
```

---

**Keep the server terminal open!** Don't close it or press Ctrl+C.
