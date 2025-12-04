# Install MongoDB on Windows - Step by Step

## Method 1: Using MongoDB Installer (Recommended)

### Step 1: Download MongoDB

1. Go to: https://www.mongodb.com/try/download/community
2. Select:
   - **Version**: Latest (7.0 or 6.0)
   - **Platform**: Windows
   - **Package**: MSI
3. Click "Download"

### Step 2: Install MongoDB

1. Run the downloaded `.msi` file
2. Click "Next" on the setup wizard
3. Accept the license agreement
4. Choose **"Complete"** installation
5. **IMPORTANT**: Check ✅ **"Install MongoDB as a Service"**
   - Service Name: MongoDB
   - Run service as: Network Service User
6. **IMPORTANT**: Check ✅ **"Install MongoDB Compass"** (GUI tool - optional but helpful)
7. Click "Install"
8. Wait for installation to complete
9. Click "Finish"

### Step 3: Verify Installation

Open PowerShell (as Administrator) and run:

```powershell
Get-Service MongoDB
```

You should see MongoDB service running.

### Step 4: Test Connection

The backend should now connect! MongoDB will be running on:

```
mongodb://localhost:27017/travel-itinerary
```

## Method 2: Using Chocolatey (Faster)

If you have Chocolatey installed:

```powershell
choco install mongodb
```

## Verify MongoDB is Working

1. Start your backend:

   ```bash
   cd backend
   npm run dev
   ```

2. You should see:
   ```
   ✅ Connected to MongoDB
   🚀 Server running on http://localhost:3000
   ```

## Troubleshooting

### MongoDB Service Not Starting

1. Open Services (Win + R, type `services.msc`)
2. Find "MongoDB" service
3. Right-click → Start
4. Set Startup Type to "Automatic"

### Port Already in Use

If port 27017 is busy:

1. Check what's using it: `netstat -ano | findstr :27017`
2. Or change MongoDB port in configuration

### Can't Connect from Backend

- Make sure MongoDB service is running
- Check `backend/.env` has: `MONGODB_URI=mongodb://localhost:27017/travel-itinerary`
- Restart backend server

## MongoDB Compass (GUI Tool)

MongoDB Compass is a visual tool to view your database:

- View collections
- Browse documents
- Run queries
- Manage data

It should be installed automatically, or download from:
https://www.mongodb.com/try/download/compass
