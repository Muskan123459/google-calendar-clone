# Quick Start - Google Maps API Key

## Fastest Way to Get Started

### 1. Get Your API Key (5 minutes)

1. Visit: https://console.cloud.google.com/
2. Click **"APIs & Services"** → **"Library"**
3. Search for **"Places API"** → Click **"Enable"**
4. Go to **"APIs & Services"** → **"Credentials"**
5. Click **"+ CREATE CREDENTIALS"** → **"API key"**
6. **Copy your API key** (looks like: `AIzaSyBxxxxxxxxxxxxx`)

### 2. Add API Key to Project (1 minute)

1. Open file: `frontend\.env.local` (I've created it for you)
2. Add this line:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=paste_your_api_key_here
   ```
3. Save the file

### 3. Restart Server (30 seconds)

```bash
# Stop server (Ctrl+C)
# Then restart:
npm run dev
```

### 4. Test It!

- Open calendar app
- Create new event
- Type in Location field
- See Google Maps suggestions! 🎉

---

**For detailed step-by-step instructions, see:** `API_KEY_SETUP_GUIDE.md`

**Need help?** Check the troubleshooting section in the guide.

