# How to Create a Google Maps API Key - Step by Step Guide

Follow these detailed steps to get your Google Maps API key for location autocomplete.

## Step 1: Go to Google Cloud Console

1. Open your web browser
2. Go to: **https://console.cloud.google.com/**
3. Sign in with your Google account (or create one if you don't have it)

## Step 2: Create or Select a Project

### Option A: Create a New Project (Recommended)

1. Click on the project dropdown at the top (it might say "Select a project" or show a project name)
2. Click **"New Project"** button
3. Enter a project name (e.g., "Calendar App" or "Google Calendar Clone")
4. Optionally select an organization
5. Click **"Create"** button
6. Wait a few seconds for the project to be created
7. Select the newly created project from the dropdown

### Option B: Use Existing Project

1. Click on the project dropdown at the top
2. Select an existing project from the list

## Step 3: Enable Places API

1. In the left sidebar, click on **"APIs & Services"** (you might see it as a hamburger menu ☰ first)
2. Click on **"Library"** in the submenu
3. In the search bar at the top, type: **"Places API"**
4. Click on **"Places API"** from the results
5. Click the blue **"Enable"** button
6. Wait for it to enable (you'll see a green checkmark or success message)

## Step 4: Create API Key

1. In the left sidebar, click on **"APIs & Services"**
2. Click on **"Credentials"** in the submenu
3. At the top, click the **"+ CREATE CREDENTIALS"** button
4. Select **"API key"** from the dropdown menu
5. A popup will appear showing your API key - **COPY IT NOW!** 
   - It looks like: `AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - Click the "Copy" button or select and copy it
   - **IMPORTANT:** Save this key somewhere safe - you won't be able to see it again later

## Step 5: (Optional but Recommended) Restrict Your API Key

### Restrict by API:

1. Click on your API key name (or click "Edit API key" in the popup)
2. Under **"API restrictions"**, select **"Restrict key"**
3. In the dropdown, check **"Places API"**
4. Click **"Save"**

### Restrict by Website (for security):

1. Still in the API key settings
2. Under **"Application restrictions"**, select **"HTTP referrers"**
3. Click **"Add an item"**
4. Add these referrers:
   - `http://localhost:3000/*` (for development)
   - `http://localhost:3001/*` (if using port 3001)
   - `http://localhost/*` (for any localhost port - recommended)
   - If you have a production domain, add: `https://yourdomain.com/*`
5. Click **"Save"**

## Step 6: Set Up API Key in Your Project

1. Go to your project folder: `C:\Users\HP\Desktop\google-calendar-clone\frontend`
2. Create a new file named: `.env.local`
   - **Important:** The file name starts with a dot (.) and has no extension
   - If you're using Windows Explorer, you might need to enable "Show hidden files" to see files starting with "."
   - Or create it directly in your code editor

3. Open `.env.local` and add this line:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_paste_here
   ```
   Replace `your_api_key_paste_here` with the API key you copied in Step 4

   Example:
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

4. Save the file

## Step 7: Restart Your Development Server

1. If your server is running, stop it by pressing `Ctrl + C` in the terminal
2. Start it again:
   ```bash
   npm run dev
   ```

## Step 8: Test It!

1. Open your calendar app in the browser
2. Click to create a new event
3. Click on the "Location" field
4. Start typing a city name (e.g., "Mumbai" or "New York")
5. You should see location suggestions appear from Google Maps!

## Troubleshooting

### "API key not configured" warning in console:
- Check that `.env.local` file exists in the `frontend` folder
- Make sure the file name is exactly `.env.local` (with the dot at the start)
- Verify the API key is correct in the file
- Restart your dev server after creating/modifying `.env.local`

### No suggestions appearing:
- Check browser console for errors (F12 → Console tab)
- Verify Places API is enabled in Google Cloud Console
- Make sure your API key has Places API enabled
- Check if you've exceeded API quota (unlikely on free tier)

### File not found errors:
- In Windows, files starting with "." might be hidden
- Create the file using your code editor (VS Code, Notepad++, etc.)
- Or use command: `echo NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key > .env.local` in the frontend folder

## Cost Information

- **Free Tier:** $200 credit per month
- **Autocomplete requests:** $2.83 per 1,000 requests
- **Free requests:** ~70,000 per month
- You'll only be charged if you exceed the free credit

## Security Note

- Never commit `.env.local` to Git (it's already in `.gitignore`)
- Keep your API key secret
- Use API key restrictions (Step 5) to prevent unauthorized use

## Need Help?

If you get stuck:
1. Check the browser console (F12) for error messages
2. Verify all steps were completed correctly
3. Make sure Places API is enabled in Google Cloud Console
4. Ensure the API key is correctly formatted in `.env.local`

