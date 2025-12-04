# How to Start the Servers

## Quick Start (2 Terminals)

### Terminal 1 - Backend Server

```powershell
cd backend
node server.js
```

You should see:

```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

### Terminal 2 - Frontend Server

```powershell
npm start
```

Then press `w` to open in browser, or visit: http://localhost:19006

---

## Troubleshooting

### Backend won't start?

- Check MongoDB is running: `Get-Service MongoDB`
- Make sure you're in the `backend` folder
- Check for error messages in the terminal

### Frontend won't start?

- Make sure you're in the root project folder (not backend)
- Check for error messages
- Try: `npm start -- --web` to force web mode

### Can't connect?

- Wait 10-15 seconds after starting servers
- Check both servers are running
- Backend must be on port 3000
- Frontend must be on port 19006
