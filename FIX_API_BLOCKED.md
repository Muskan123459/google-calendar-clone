# Fix: ApiTargetBlockedMapError

## The Problem
Your API key is being blocked. This happens when:
1. **Application restrictions** are blocking your localhost
2. **Places API** is not enabled
3. **API restrictions** don't include Places API

## Step-by-Step Fix

### Step 1: Go to Your API Key Settings
1. Open: https://console.cloud.google.com/apis/credentials
2. Click on your API key: `AIzaSyBp_rRc3zctq3FJAsDzRJFuBDKExzm0Wq4`

### Step 2: Fix Application Restrictions
1. Scroll to **"Application restrictions"** section
2. Select **"Websites"** (if not already selected)
3. Under **"Website restrictions"**, click **"+ ADD AN ITEM"**
4. Add: `http://localhost/*`
   - This covers ALL localhost ports (3000, 3001, etc.)
5. Click **"SAVE"** at the bottom

### Step 3: Check API Restrictions
1. Scroll to **"API restrictions"** section
2. You have two options:

   **Option A (Easier for testing):**
   - Select **"Don't restrict key"**
   - Click **"SAVE"**

   **Option B (More secure):**
   - Select **"Restrict key"**
   - Check **"Places API"** in the list
   - Click **"SAVE"**

### Step 4: Verify Places API is Enabled
1. Go to: https://console.cloud.google.com/apis/library
2. Search for **"Places API"**
3. Click on **"Places API"**
4. If it says **"Enable"**, click it
5. Wait for it to show **"API enabled"** (green checkmark)

### Step 5: Wait and Test
1. **Wait 1-2 minutes** for changes to take effect
2. **Hard refresh** your browser: `Ctrl + Shift + R`
3. **Clear browser cache** if needed
4. Try typing in the location field again

## Quick Test (Temporary - Remove Restrictions)
If you want to test quickly:
1. Set **"Application restrictions"** to **"None"**
2. Set **"API restrictions"** to **"Don't restrict key"**
3. Save and test
4. **Once it works**, add restrictions back for security

## Still Not Working?
Check the browser console for:
- Any red error messages
- The exact error status code
- Network tab → Check if the Google Maps script is loading

## Common Mistakes
❌ Only adding `localhost:3000/*` (your server is on 3001)  
✅ Add `http://localhost/*` instead

❌ Forgetting to click "SAVE"  
✅ Always click "SAVE" after making changes

❌ Not waiting for changes to propagate  
✅ Wait 1-2 minutes after saving

