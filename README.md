# Concept Relationship Analyzer

An AI-powered web application that analyzes and visualizes the relationship between any two concepts using Claude AI. The app provides interactive graphs, relationship analysis, and maintains a persistent history of all analyses.

![Concept Relationship Analyzer](https://img.shields.io/badge/AI-Powered-00ff41?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react)
![Claude AI](https://img.shields.io/badge/Claude-Sonnet%204-purple?style=for-the-badge)

## 🎯 Features

- **AI-Powered Analysis**: Uses Claude Sonnet 4 to analyze conceptual relationships
- **Interactive Visualization**: Beautiful area charts showing how concepts relate
- **Relationship Types**: Identifies positive, negative, inverse, neutral, or complex relationships
- **Persistent History**: All analyses are saved and can be reloaded anytime
- **Real-Time Insights**: Get mechanism explanations, real-world examples, and key insights
- **Brutalist Design**: Distinctive technical aesthetic with animated grain effects

## 🚀 Quick Start

### Prerequisites

- Node.js 16.x or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/concept-relationship-analyzer.git
   cd concept-relationship-analyzer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` (or the URL shown in your terminal)

## 📦 Manual Setup (If you're starting from scratch)

If you want to set up the project manually:

### Step 1: Create a new React + Vite project

```bash
npm create vite@latest concept-relationship-analyzer -- --template react
cd concept-relationship-analyzer
```

### Step 2: Install required dependencies

```bash
npm install lucide-react recharts
```

### Step 3: Replace App.jsx

Replace the contents of `src/App.jsx` with the code from `App.jsx` in this repository.

### Step 4: Update index.css (Optional)

For best results, update `src/index.css` with:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Courier New', monospace;
  background: #000;
  color: #fff;
}
```

### Step 5: Run the application

```bash
npm run dev
```

## 🎮 How to Use

1. **Enter Two Concepts**
   - Type any concept in "CONCEPT_A" (e.g., "house affordability")
   - Type a related concept in "CONCEPT_B" (e.g., "money printing")

2. **Execute Analysis**
   - Click the "EXECUTE_ANALYSIS" button
   - Wait for Claude AI to analyze the relationship

3. **View Results**
   - See the relationship type, strength, and detailed explanation
   - Explore the interactive graph visualization
   - Read the mechanism, real-world examples, and key insights

4. **Access History**
   - Scroll to the bottom to see all previous analyses
   - Click "Load" to reload any previous analysis
   - Click "Delete" to remove specific analyses
   - Use "CLEAR_ALL" to wipe the entire history

## 🌟 Example Concepts to Try

- **Economic**: "inflation" → "purchasing power"
- **Social**: "social media usage" → "mental health"
- **Education**: "education level" → "income"
- **Environmental**: "deforestation" → "biodiversity"
- **Health**: "exercise" → "longevity"
- **Technology**: "AI advancement" → "job displacement"

## 🛠️ Technology Stack

- **Frontend Framework**: React 18.x
- **Build Tool**: Vite
- **AI Model**: Claude Sonnet 4 (Anthropic API)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Styling**: Tailwind CSS utility classes
- **Storage**: Browser Persistent Storage API

## 📂 Project Structure

```
concept-relationship-analyzer/
├── src/
│   ├── App.jsx              # Main application component
│   ├── main.jsx             # Application entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
├── README.md                # This file
├── PROJECT_REQUIREMENTS.md  # High-level requirements
└── TECHNICAL_SPEC.md        # Low-level technical details
```

## 🔒 API Configuration

This application uses the Anthropic Claude API. The API is accessed through the browser, and **no API key configuration is required** when running in the Claude.ai artifact environment.

If you want to deploy this independently:
- You'll need an Anthropic API key
- Add authentication headers to the fetch request in `App.jsx`
- See [Anthropic's documentation](https://docs.anthropic.com) for details

## 🐛 Troubleshooting

### Issue: "Module not found" errors
**Solution**: Make sure all dependencies are installed
```bash
npm install
```

### Issue: Blank screen or white page
**Solution**: Check the browser console for errors and ensure you're using Node.js 16+

### Issue: Storage not persisting
**Solution**: Ensure your browser allows localStorage and has storage quota available

### Issue: API errors
**Solution**: This app requires the Anthropic API. When running locally outside of Claude.ai, you'll need to add API authentication.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Built with [Claude AI](https://www.anthropic.com/claude) by Anthropic
- Charts powered by [Recharts](https://recharts.org)
- Icons from [Lucide](https://lucide.dev)

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Made with ❤️ and AI**
# concept-relationship-analyzer
# concept-relationship-analyzer
