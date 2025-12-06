# Starting Backend Server

## ⚠️ Error: "ERR_CONNECTION_REFUSED"

This means your **backend server is not running**.

## 🚀 Solution: Start Backend Server

### Quick Start:

```bash
cd backend
npm start
```

### What You Should See:

```
🚀 Server running on http://0.0.0.0:3000
✅ MongoDB connected
✅ Supabase connected
```

### Verify It's Working:

1. **Open browser:** `http://localhost:3000/api/health`
2. **Should see:** `{"status":"OK","message":"Travel Itinerary API is running"}`

## 📋 Full Startup Process

### Step 1: Navigate to Backend

```bash
cd backend
```

### Step 2: Start Server

```bash
npm start
```

### Step 3: Wait for Ready

Look for:
- ✅ `Server running on http://0.0.0.0:3000`
- ✅ `MongoDB connected` (if using MongoDB)
- ✅ `Supabase connected` (if using Supabase)

### Step 4: Keep It Running

**Don't close this terminal!** The server needs to stay running.

## 🆘 Troubleshooting

### "Port 3000 already in use"
- Another process is using port 3000
- Find and stop it, or change port in backend config

### "MongoDB connection failed"
- Check if MongoDB is running
- Verify `.env` has correct `MONGODB_URI`

### "Supabase connection failed"
- Check `.env` has Supabase credentials
- Verify Supabase project is active

### Server starts but crashes
- Check backend terminal for error messages
- Verify all dependencies installed: `npm install`

## 💡 Pro Tip

**Keep backend running in a separate terminal window:**
- Terminal 1: Backend server (`cd backend && npm start`)
- Terminal 2: Frontend dev server (`npm start`)

---

**Once backend is running, your app will connect!** 🚀

