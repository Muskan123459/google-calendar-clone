# Troubleshooting ApiTargetBlockedMapError

If you've done everything and still get this error, try these steps:

## 1. Check Billing Account

**This is often the issue!** Google Maps requires a billing account even for free tier.

1. Go to: https://console.cloud.google.com/billing
2. Check if you have a billing account linked to your project
3. If not:
   - Click "Link a billing account"
   - Add a payment method (you won't be charged if you stay within free tier)
   - Link it to your project

## 2. Verify API Key is Correct

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click on your API key
3. Copy the key again
4. Check your `.env.local` file matches exactly
5. Make sure there are no extra spaces or characters

## 3. Temporarily Remove ALL Restrictions

To test if restrictions are the issue:

1. Go to your API key settings
2. Set **"Application restrictions"** to **"None"**
3. Set **"API restrictions"** to **"Don't restrict key"**
4. Click **"SAVE"**
5. Wait 2 minutes
6. Hard refresh browser: `Ctrl + Shift + R`
7. Test again

If it works now, then restrictions were the issue. Add them back one by one.

## 4. Check Project Selection

Make sure you're editing the API key in the correct project:

1. Check the project dropdown at the top of Google Cloud Console
2. Make sure it's the same project where you enabled Places API
3. If not, switch to the correct project

## 5. Enable Required APIs

Make sure these are enabled in the SAME project:

1. **Places API** - Required for autocomplete
2. **Maps JavaScript API** - Sometimes required too

Go to: https://console.cloud.google.com/apis/library
- Search for "Places API" → Enable
- Search for "Maps JavaScript API" → Enable

## 6. Check API Key Quota

1. Go to: https://console.cloud.google.com/apis/api/places-backend.googleapis.com/quotas
2. Check if you've exceeded any quotas
3. Free tier gives $200 credit/month

## 7. Test API Key Directly

Test your API key in a browser:

Open this URL (replace YOUR_KEY with your actual key):
```
https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&libraries=places
```

If you see JavaScript code, the key works.
If you see an error, the key is blocked.

## 8. Create a New API Key

If nothing works, create a fresh API key:

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click "+ CREATE CREDENTIALS" → "API key"
3. Copy the new key
4. Update `.env.local` with the new key
5. Restart your server
6. Test with NO restrictions first
7. Once it works, add restrictions

## Still Not Working?

Check browser console for:
- Exact error message
- Network tab → See if the script request is being blocked
- Any other error messages

Share the exact console output and I can help further!

