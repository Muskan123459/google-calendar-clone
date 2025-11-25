# Fix: ApiTargetBlockedMapError

You're seeing this error because your API key is being blocked. Here's how to fix it:

## Solution 1: Check API Key Restrictions

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **"APIs & Services"** → **"Credentials"**
3. Click on your API key (the one starting with `AIzaSyBp_rRc3...`)
4. Scroll down to **"Application restrictions"**
5. Make sure it's set to **"Websites"** (not "None")
6. Under "Website restrictions", make sure you have:
   - `http://localhost/*` (covers all ports)
   - OR specifically: `http://localhost:3001/*`
7. Click **"SAVE"** at the bottom

## Solution 2: Enable Places API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **"APIs & Services"** → **"Library"**
3. Search for **"Places API"**
4. Click on **"Places API"**
5. If it says "Enable", click it
6. Wait for it to enable (you'll see a green checkmark)

## Solution 3: Check API Restrictions

1. In your API key settings, scroll to **"API restrictions"**
2. Make sure it's set to **"Don't restrict key"** (for testing)
   - OR select **"Restrict key"** and check **"Places API"**
3. Click **"SAVE"**

## After Making Changes

1. Wait 1-2 minutes for changes to propagate
2. Refresh your browser (hard refresh: `Ctrl + Shift + R`)
3. Try typing in the location field again

## Quick Test

If you want to test without restrictions temporarily:
1. Set "Application restrictions" to **"None"**
2. Set "API restrictions" to **"Don't restrict key"**
3. Save and test
4. Once it works, add restrictions back for security

