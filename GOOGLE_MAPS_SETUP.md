# Google Maps API Setup Guide

The location autocomplete now uses Google Places API to fetch real location data from Google Maps.

## Steps to Set Up

### 1. Get a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Places API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Places API"
   - Click on it and press "Enable"

### 2. Create an API Key

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy your API key

### 3. Configure the API Key

Create a file named `.env.local` in the `frontend` folder with:

```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

Replace `your_actual_api_key_here` with your actual API key.

### 4. Restrict Your API Key (Recommended for Production)

1. Go to "APIs & Services" > "Credentials"
2. Click on your API key to edit it
3. Under "API restrictions", select "Restrict key"
4. Choose "Places API" from the list
5. Under "Website restrictions", add your domain (e.g., `localhost:3000` for development)

### 5. Restart the Development Server

After adding the API key, restart your Next.js server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

## Features

- **Real-time location suggestions** from Google Maps
- **All cities, towns, and places** available on Google Maps
- **Smart autocomplete** with detailed location information
- **Keyboard navigation** (Arrow keys, Enter, Escape)

## Cost

- Google Maps Places API offers a free tier: **$200 credit per month**
- Autocomplete requests cost: **$2.83 per 1,000 requests**
- This typically covers ~70,000 autocomplete requests per month for free

## Troubleshooting

If locations don't appear:
1. Check that your API key is correct in `.env.local`
2. Verify that Places API is enabled in Google Cloud Console
3. Check browser console for any error messages
4. Make sure you've restarted the dev server after adding the API key

## Fallback

If no API key is provided, the location input will still work but won't show autocomplete suggestions. Users can still type custom locations manually.

