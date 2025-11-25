# GitHub Repository Setup Instructions

This guide will help you create a GitHub repository and share it with the specified collaborators.

## Step 1: Create a New GitHub Repository

1. Go to [GitHub](https://github.com) and sign in to your account
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the repository details:
   - **Repository name**: `google-calendar-clone` (or your preferred name)
   - **Description**: "A full-featured Google Calendar clone built with Next.js, React, Express.js, and SQLite"
   - **Visibility**: Choose **Public** or **Private** (as per your preference)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 2: Initialize Git in Your Local Project

Open a terminal in the project root directory (`C:\Users\HP\Desktop\google-calendar-clone`) and run:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Google Calendar Clone with full features"

# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/google-calendar-clone.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Add Collaborators

### Option A: Via GitHub Web Interface

1. Go to your repository on GitHub
2. Click on **"Settings"** tab
3. Click on **"Collaborators"** in the left sidebar
4. Click **"Add people"** button
5. Enter the GitHub usernames:
   - `Naman-Bhalla`
   - `raun`
6. Click **"Add [username] to this repository"** for each user
7. They will receive an email invitation to collaborate

### Option B: Via GitHub CLI (if installed)

```bash
gh repo add-collaborator YOUR_USERNAME/google-calendar-clone Naman-Bhalla
gh repo add-collaborator YOUR_USERNAME/google-calendar-clone raun
```

## Step 4: Verify Repository Contents

Make sure your repository includes:

- ✅ `README.md` - Complete documentation
- ✅ `frontend/` - All frontend source code
- ✅ `backend/` - All backend source code
- ✅ `.gitignore` - Properly configured to exclude sensitive files
- ✅ All component files, styles, and configurations

## Step 5: Create .env.example Files (Optional but Recommended)

Create example environment files so collaborators know what variables are needed:

### `frontend/.env.example`
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

### `backend/.env.example` (if you add environment variables later)
```env
PORT=5000
```

## Important Notes

1. **Never commit sensitive data:**
   - API keys
   - Database files (calendar.db)
   - `.env` files
   - `node_modules/`

2. **The `.gitignore` files are already configured** to exclude:
   - Database files
   - Environment variables
   - Node modules
   - Build artifacts

3. **Repository Structure:**
   ```
   google-calendar-clone/
   ├── README.md
   ├── .gitignore
   ├── frontend/
   │   ├── .gitignore
   │   ├── package.json
   │   ├── components/
   │   ├── lib/
   │   ├── pages/
   │   ├── styles/
   │   └── public/
   └── backend/
       ├── .gitignore
       ├── package.json
       └── server.js
   ```

## Troubleshooting

### If you get "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/google-calendar-clone.git
```

### If collaborators can't access
- Verify they accepted the invitation
- Check repository visibility settings
- Ensure their GitHub usernames are correct

### If you need to update the repository later
```bash
git add .
git commit -m "Your commit message"
git push origin main
```

## Next Steps for Collaborators

Once added, collaborators should:

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/google-calendar-clone.git
   cd google-calendar-clone
   ```

2. Install dependencies:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```

3. Set up environment variables (see README.md)

4. Run the application (see README.md for detailed instructions)

---

**Note:** Replace `YOUR_USERNAME` with your actual GitHub username throughout this guide.

