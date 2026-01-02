# GitHub Upload Instructions

Since automated upload isn't available, please follow these manual steps to upload the project to GitHub:

## Method 1: Using GitHub Web Interface (Easiest)

### Step 1: Create New Repository
1. Go to https://github.com/new
2. Repository name: `concept-relationship-analyzer`
3. Description: `AI-powered web application that analyzes and visualizes relationships between concepts using Claude AI`
4. Make it **Public**
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### Step 2: Upload Files
Since all files are ready in the `/home/claude/concept-relationship-analyzer` directory, you have two options:

#### Option A: Upload via Web (Simple but tedious)
1. On your new repository page, click "uploading an existing file"
2. Drag and drop all files from the project directory
3. Commit the files

#### Option B: Use Git Command Line (Recommended)
1. Download all the files from the `/home/claude/concept-relationship-analyzer` directory
2. On your local machine, open terminal/command prompt
3. Navigate to the project directory
4. Run these commands:

```bash
# Initialize git (if not already done)
git init
git branch -m main

# Add all files
git add -A

# Commit
git commit -m "Initial commit: Concept Relationship Analyzer with AI-powered analysis, visualization, and persistent history"

# Add your GitHub repository as remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/concept-relationship-analyzer.git

# Push to GitHub
git push -u origin main
```

## Method 2: Using GitHub CLI (gh)

If you have GitHub CLI installed:

```bash
# Navigate to project directory
cd /path/to/concept-relationship-analyzer

# Create repository and push
gh repo create concept-relationship-analyzer --public --source=. --remote=origin --push
```

## Method 3: Using GitHub Desktop

1. Open GitHub Desktop
2. File → Add Local Repository
3. Choose the `concept-relationship-analyzer` folder
4. Click "Publish repository" button
5. Uncheck "Keep this code private"
6. Click "Publish repository"

## Verification

After upload, your repository should contain:
- ✅ README.md (with installation instructions)
- ✅ PROJECT_REQUIREMENTS.md (high-level requirements)
- ✅ TECHNICAL_SPEC.md (low-level technical details)
- ✅ package.json
- ✅ vite.config.js
- ✅ index.html
- ✅ src/App.jsx (main application)
- ✅ src/main.jsx
- ✅ src/index.css
- ✅ .gitignore
- ✅ LICENSE

## Your GitHub Token

Your token: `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`

**⚠️ SECURITY WARNING**: This token is now exposed. After uploading, please:
1. Go to https://github.com/settings/tokens
2. Delete this token
3. Generate a new one for future use

## Next Steps

After successful upload:
1. Visit your repository URL: `https://github.com/YOUR_USERNAME/concept-relationship-analyzer`
2. Share the link with others
3. Users can clone and run it following the README instructions
4. Consider setting up GitHub Pages for live demo (optional)

## Setting Up GitHub Pages (Optional)

To deploy a live version:
1. Go to repository Settings → Pages
2. Source: Deploy from branch
3. Branch: main, folder: / (root)
4. Run `npm run build` locally
5. Deploy the `dist` folder contents

Or use Vercel/Netlify for easier deployment (see README for details).
