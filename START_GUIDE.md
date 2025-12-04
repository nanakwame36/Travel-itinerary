# 🚀 Quick Start Guide

## Start Both Servers (Backend + Frontend)

### ✅ **Recommended Method:**

```powershell
npm run start:all
```

### Alternative Method:

```powershell
.\start-all.ps1
```

---

## What Happens:

1. **Backend Server** starts first (Port 3000)
   - Waits for backend to be ready
   - Checks health endpoint

2. **Frontend Server** starts second (Port 8081)
   - Metro Bundler starts
   - Shows QR code for mobile

3. **Two Windows Open:**
   - "Backend Server (Port 3000)" - API server
   - "Frontend Server (Metro Bundler)" - React Native app

---

## Server URLs:

- **Backend API:** http://localhost:3000
- **Frontend Web:** http://localhost:8081
- **Health Check:** http://localhost:3000/api/health

---

## Frontend Controls:

In the Frontend window, you can press:

- **`w`** - Open in web browser
- **`a`** - Open Android emulator
- **`i`** - Open iOS simulator
- **`r`** - Reload the app
- **`Ctrl+C`** - Stop server

---

## Stop Servers:

Close both PowerShell windows, or press `Ctrl+C` in each window.

---

## Troubleshooting:

### Backend won't start:

- Check if port 3000 is already in use
- Verify `backend/.env` has Supabase credentials
- Check backend window for error messages

### Frontend won't start:

- Check if port 8081 is already in use
- Try: `npm run start:clear` to clear cache
- Check frontend window for error messages

### Both servers already running:

The script will automatically stop existing servers before starting new ones.
