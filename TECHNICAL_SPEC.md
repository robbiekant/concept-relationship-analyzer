# Technical Specification Document
## Concept Relationship Analyzer

**Version**: 1.0.0  
**Date**: January 1, 2026  
**Architecture**: Single-Page Application (SPA)

---

## 1. System Architecture

### 1.1 Overview
The application follows a client-side architecture with no backend server. All processing occurs in the user's browser, with API calls made directly to the Anthropic Claude API.

```
┌─────────────────────────────────────────────────────────┐
│                     User Browser                        │
│  ┌───────────────────────────────────────────────────┐  │
│  │              React Application                    │  │
│  │  ┌─────────────┐  ┌──────────────┐              │  │
│  │  │ UI Layer    │  │ State Mgmt   │              │  │
│  │  │ (Components)│  │ (useState/   │              │  │
│  │  │             │  │  useEffect)  │              │  │
│  │  └──────┬──────┘  └──────┬───────┘              │  │
│  │         │                 │                       │  │
│  │         └────────┬────────┘                       │  │
│  │                  │                                │  │
│  │         ┌────────▼────────┐                       │  │
│  │         │  Business Logic │                       │  │
│  │         │  (Functions)    │                       │  │
│  │         └────────┬────────┘                       │  │
│  │                  │                                │  │
│  │         ┌────────▼────────┐                       │  │
│  │         │ Storage Layer   │                       │  │
│  │         │ (Persistent API)│                       │  │
│  │         └─────────────────┘                       │  │
│  └───────────────────────────────────────────────────┘  │
│                          │                              │
│                          │ HTTPS                        │
│                          ▼                              │
│              ┌──────────────────────┐                   │
│              │  Anthropic Claude    │                   │
│              │       API            │                   │
│              └──────────────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

### 1.2 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | React | 18.x | UI component library |
| Build Tool | Vite | 5.x | Development server & bundler |
| Language | JavaScript | ES6+ | Application logic |
| Styling | CSS-in-JS | Native | Component styling |
| Charts | Recharts | 2.x | Data visualization |
| Icons | Lucide React | Latest | UI icons |
| Storage | Browser Storage API | Native | Data persistence |
| AI Model | Claude Sonnet 4 | Latest | Concept analysis |

---

## 2. Component Architecture

### 2.1 Component Hierarchy

```
App (Root)
└── ConceptRelationshipVisualizer
    ├── Canvas (Grain Effect)
    ├── Header
    │   └── Title + Status
    ├── InputSection
    │   ├── ConceptInput A
    │   ├── ArrowIcon
    │   ├── ConceptInput B
    │   └── AnalyzeButton
    ├── ErrorDisplay (conditional)
    ├── ResultsSection (conditional)
    │   ├── RelationshipOverview
    │   │   ├── TypeIcon
    │   │   ├── Strength
    │   │   └── Description
    │   ├── VisualizationChart
    │   │   └── AreaChart (Recharts)
    │   └── KeyInsight
    ├── HistorySection
    │   ├── HistoryHeader
    │   ├── HistoryTable
    │   │   └── HistoryRow[]
    │   │       ├── Timestamp
    │   │       ├── Concepts
    │   │       ├── RelationshipType
    │   │       ├── Strength
    │   │       ├── Insight
    │   │       └── Actions
    │   └── ClearButton
    └── Footer
```

### 2.2 Component Specifications

#### 2.2.1 Main Component: ConceptRelationshipVisualizer

**Purpose**: Root component managing all application state and orchestrating child components

**State Variables**:
```javascript
const [concept1, setConcept1] = useState('');           // string: First concept input
const [concept2, setConcept2] = useState('');           // string: Second concept input
const [loading, setLoading] = useState(false);          // boolean: API request status
const [result, setResult] = useState(null);             // object|null: Analysis result
const [error, setError] = useState(null);               // string|null: Error message
const [history, setHistory] = useState([]);             // array: Analysis history
const [loadingHistory, setLoadingHistory] = useState(true); // boolean: History load status
const canvasRef = useRef(null);                         // ref: Canvas element for grain
```

**Key Methods**:
- `analyzeRelationship()`: Main API call handler
- `loadHistoryItem(item)`: Restore previous analysis
- `deleteHistoryItem(id)`: Remove history entry
- `clearHistory()`: Delete all history
- `getRelationshipIcon(type)`: Icon selector utility
- `getRelationshipColor(type)`: Color selector utility

**Effects**:
1. Grain animation (canvas rendering loop)
2. History loading from storage (on mount)

---

## 3. Data Models

### 3.1 Analysis Result Object

```typescript
interface AnalysisResult {
  relationshipType: 'positive' | 'negative' | 'neutral' | 'inverse' | 'complex';
  strength: number;                    // 0-100
  description: string;                 // 2-3 sentences
  mechanism: string;                   // How one affects the other
  dataPoints: DataPoint[];             // Array of 5 points
  realWorldExample: string;            // Concrete example
  keyInsight: string;                  // Main takeaway
}

interface DataPoint {
  x: string;                          // Label (e.g., "Low Concept A")
  value1: number;                     // Concept A value (0-100)
  value2: number;                     // Concept B value (0-100)
}
```

### 3.2 History Item Object

```typescript
interface HistoryItem {
  id: string;                         // Unique identifier (timestamp)
  timestamp: number;                  // Unix timestamp in milliseconds
  concept1: string;                   // First concept name
  concept2: string;                   // Second concept name
  result: AnalysisResult;             // Full analysis result
}
```

### 3.3 Storage Schema

**Key Pattern**: `analysis:{id}`  
**Value**: JSON stringified HistoryItem

Example:
```
Key: "analysis:1704153600000"
Value: "{\"id\":\"1704153600000\",\"timestamp\":1704153600000,...}"
```

---

## 4. API Integration

### 4.1 Anthropic Claude API

**Endpoint**: `https://api.anthropic.com/v1/messages`  
**Method**: POST  
**Model**: `claude-sonnet-4-20250514`

**Request Structure**:
```javascript
{
  model: "claude-sonnet-4-20250514",
  max_tokens: 1000,
  messages: [
    {
      role: "user",
      content: "Analyze the relationship between \"${concept1}\" and \"${concept2}\"..."
    }
  ]
}
```

**Response Handling**:
```javascript
// Response structure
{
  content: [
    {
      type: "text",
      text: "{JSON response from Claude}"
    }
  ]
}

// Extraction process:
1. Parse response.data.content
2. Find text block
3. Strip markdown formatting (```json)
4. Parse JSON
5. Validate structure
6. Update state
```

**Error Handling**:
- Network errors: Display generic error message
- Parsing errors: Display parsing error
- API errors: Display API-specific error
- Timeout: 30 second timeout with abort controller

### 4.2 Prompt Engineering

**Prompt Structure**:
1. Clear instruction
2. JSON format specification
3. Field descriptions with examples
4. Data point structure
5. Quality guidelines

**Key Prompt Elements**:
- "EXACTLY this JSON format" - ensures consistency
- "no other text, preamble, or markdown" - prevents parsing issues
- Concrete examples for each field
- Relationship type options clearly defined
- Data point count specified (5 points)

---

## 5. Storage System

### 5.1 Persistent Storage API

**Implementation**: Browser Persistent Storage API  
**Fallback**: None (feature requires storage)

**API Methods Used**:
```javascript
// Get single item
await window.storage.get(key, shared=false)
// Returns: { key, value, shared } | null

// Set item
await window.storage.set(key, value, shared=false)
// Returns: { key, value, shared } | null

// Delete item
await window.storage.delete(key, shared=false)
// Returns: { key, deleted, shared } | null

// List keys
await window.storage.list(prefix, shared=false)
// Returns: { keys: string[], prefix?, shared } | null
```

**Storage Operations**:

1. **Save Analysis**:
   ```javascript
   const historyItem = { id, timestamp, concept1, concept2, result };
   await window.storage.set(`analysis:${id}`, JSON.stringify(historyItem));
   ```

2. **Load History**:
   ```javascript
   const keys = await window.storage.list('analysis:');
   const items = await Promise.all(
     keys.keys.map(key => window.storage.get(key))
   );
   ```

3. **Delete Item**:
   ```javascript
   await window.storage.delete(`analysis:${id}`);
   ```

4. **Clear All**:
   ```javascript
   const keys = await window.storage.list('analysis:');
   await Promise.all(keys.keys.map(key => window.storage.delete(key)));
   ```

**Error Handling**:
- All storage operations wrapped in try-catch
- Silent failures logged to console
- UI continues to function without storage
- User notified of storage issues via console logs

---

## 6. Visualization System

### 6.1 Chart Implementation

**Library**: Recharts  
**Component**: AreaChart with gradient fills

**Chart Configuration**:
```javascript
<AreaChart data={dataPoints}>
  // Gradients defined in <defs>
  <defs>
    <linearGradient id="gradient1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3}/>
      <stop offset="95%" stopColor="#00ff41" stopOpacity={0}/>
    </linearGradient>
    // ... gradient2 for second concept
  </defs>
  
  // Grid, axes, tooltip
  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
  <XAxis dataKey="x" stroke="#71717a" />
  <YAxis stroke="#71717a" />
  <Tooltip />
  
  // Data series
  <Area type="monotone" dataKey="value1" 
        stroke="#00ff41" fill="url(#gradient1)" />
  <Area type="monotone" dataKey="value2" 
        stroke="#ff0055" fill="url(#gradient2)" />
</AreaChart>
```

**Responsive Container**:
- Width: 100% (fills parent)
- Height: 400px fixed
- Min-width: 280px (mobile)

### 6.2 Color Coding

**Relationship Type Colors**:
```javascript
const colors = {
  positive: '#00ff41',    // Matrix green
  negative: '#ff0055',    // Hot pink/red
  inverse: '#ff0055',     // Same as negative
  neutral: '#ffaa00',     // Amber/orange
  complex: '#ffaa00'      // Same as neutral
}
```

**Icon Mapping**:
- Positive: TrendingUp
- Negative/Inverse: TrendingDown
- Neutral/Complex: Minus

---

## 7. Animation System

### 7.1 Grain Effect

**Implementation**: Canvas 2D Context with requestAnimationFrame

```javascript
const animate = () => {
  const imageData = ctx.createImageData(canvas.width, canvas.height);
  const buffer32 = new Uint32Array(imageData.data.buffer);
  
  // 1.5% pixel probability
  for (let i = 0; i < buffer32.length; i++) {
    if (Math.random() < 0.015) {
      buffer32[i] = 0x0f0f0f0f;  // Dark gray grain
    }
  }
  
  ctx.putImageData(imageData, 0, 0);
  frame = requestAnimationFrame(animate);
};
```

**Performance Optimization**:
- Uses Uint32Array for efficient pixel manipulation
- Fixed canvas size (set once)
- 60 FPS target
- Cleanup on unmount prevents memory leaks

### 7.2 CSS Animations

**Fade In (Results)**:
```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
/* Applied to: .animate-[fadeIn_0.6s_ease-out] */
```

**Pulse Animation** (Status indicator):
```css
/* Applied to: .animate-pulse */
/* Native Tailwind class - opacity oscillation */
```

**Spin Animation** (Loading):
```css
/* Applied to: .animate-spin */
/* Native Tailwind class - 360° rotation */
```

---

## 8. Performance Optimization

### 8.1 Rendering Optimization

**Strategies**:
1. Conditional rendering (results only when available)
2. Canvas animation isolated in useEffect
3. Memoization opportunities:
   - `getRelationshipIcon()` - pure function
   - `getRelationshipColor()` - pure function
4. Event handler optimization:
   - No inline function definitions
   - Debouncing not needed (button click)

### 8.2 Storage Optimization

**Strategies**:
1. JSON compression: Minimal field names
2. Lazy loading: History loaded on demand
3. Efficient queries: List with prefix filter
4. Batch operations: Promise.all for parallel loading

### 8.3 Network Optimization

**Strategies**:
1. Single API call per analysis
2. No polling or continuous requests
3. Efficient payload: Structured JSON
4. Error handling prevents retry storms

---

## 9. Error Handling

### 9.1 Error Categories

**1. Input Validation Errors**:
```javascript
if (!concept1.trim() || !concept2.trim()) {
  setError('Please enter both concepts');
  return;
}
```

**2. Network Errors**:
```javascript
catch (err) {
  setError('Failed to analyze relationship. Please try again.');
  console.error(err);
}
```

**3. Parsing Errors**:
```javascript
try {
  const cleanContent = content.replace(/```json|```/g, '').trim();
  const parsedResult = JSON.parse(cleanContent);
} catch {
  setError('Failed to parse AI response');
}
```

**4. Storage Errors**:
```javascript
try {
  await window.storage.set(key, value);
} catch (storageErr) {
  console.error('Failed to save to storage:', storageErr);
  // Continue without saving - non-critical
}
```

### 9.2 Error Display

**UI Pattern**:
```jsx
{error && (
  <div className="border border-red-900 bg-red-950/30 px-4 py-3">
    ERROR: {error}
  </div>
)}
```

**User Experience**:
- Errors are displayed inline
- Red color scheme for visibility
- Technical details hidden (logged to console)
- Clear, actionable messages
- Errors don't block other functionality

---

## 10. Security Considerations

### 10.1 Data Security

**Client-Side Only**:
- No backend server = no server-side vulnerabilities
- No user authentication = no credential theft
- No database = no SQL injection

**Storage Security**:
- Data stored in browser only
- No cross-origin access
- User controls data deletion
- No sensitive information stored

### 10.2 API Security

**Concerns**:
- API key not required in Claude.ai environment
- For standalone deployment: Key must be secured
- Rate limiting handled by API provider
- No PII sent to API (only concept names)

**Recommendations for Production**:
1. Implement backend proxy for API calls
2. Use environment variables for API keys
3. Implement rate limiting
4. Add CORS protection
5. Use HTTPS exclusively

### 10.3 XSS Prevention

**Measures**:
- React auto-escapes all rendered text
- No `dangerouslySetInnerHTML` used
- User input sanitized by React
- JSON parsing validates structure

---

## 11. Browser Compatibility

### 11.1 Minimum Requirements

| Feature | Requirement |
|---------|-------------|
| JavaScript | ES6+ (2015) |
| CSS | Grid, Flexbox |
| APIs | Fetch, Storage, Canvas |
| Browser Versions | Chrome 60+, Firefox 55+, Safari 12+, Edge 79+ |

### 11.2 Polyfills

**Not Required**:
- Modern browsers supported
- Vite handles transpilation
- No legacy IE support needed

**Optional Additions**:
- `core-js` for older browsers
- `whatwg-fetch` polyfill

---

## 12. Testing Strategy

### 12.1 Unit Testing

**Framework**: Vitest (recommended) or Jest

**Test Coverage Areas**:
1. Pure utility functions:
   - `getRelationshipIcon()`
   - `getRelationshipColor()`
2. Data transformation:
   - JSON parsing logic
   - History item creation
3. Storage operations:
   - Save/load/delete flows

### 12.2 Integration Testing

**Tools**: React Testing Library

**Test Scenarios**:
1. Full analysis flow:
   - Input → Submit → Display results
2. History management:
   - Save → Load → Delete
3. Error handling:
   - Invalid input → Error display
   - API failure → Error message

### 12.3 E2E Testing

**Tools**: Playwright or Cypress

**Critical Paths**:
1. New user analysis
2. Returning user with history
3. Mobile responsive flow

---

## 13. Deployment

### 13.1 Build Process

**Commands**:
```bash
# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

**Build Output**:
```
dist/
├── assets/
│   ├── index-[hash].js      # Bundled JavaScript
│   └── index-[hash].css     # Bundled CSS
└── index.html               # Entry point
```

### 13.2 Deployment Platforms

**Recommended Options**:
1. **Vercel**: Zero-config deployment
2. **Netlify**: Drag-and-drop deployment
3. **GitHub Pages**: Free static hosting
4. **Cloudflare Pages**: Fast global CDN

**Configuration Example (Vercel)**:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install"
}
```

### 13.3 Environment Variables

**For Production with API Key**:
```bash
VITE_ANTHROPIC_API_KEY=your_key_here
```

**Access in Code**:
```javascript
const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
```

---

## 14. Monitoring and Analytics

### 14.1 Performance Monitoring

**Metrics to Track**:
- API response time
- Render performance
- Storage operation latency
- Error rates

**Implementation Options**:
- Browser Performance API
- Sentry for error tracking
- Google Analytics for usage
- Custom logging utility

### 14.2 User Analytics

**Recommended Events**:
- Analysis completed
- History item loaded
- History cleared
- Error encountered
- Page view duration

---

## 15. Code Organization

### 15.1 File Structure

```
src/
├── App.jsx                  # Main component (current)
├── main.jsx                 # Entry point
├── index.css                # Global styles
├── components/              # (Future) Component directory
│   ├── ConceptInput.jsx
│   ├── AnalysisResults.jsx
│   ├── HistoryTable.jsx
│   └── GrainCanvas.jsx
├── utils/                   # (Future) Utility functions
│   ├── storage.js
│   ├── api.js
│   └── helpers.js
└── constants/               # (Future) Constants
    ├── colors.js
    └── config.js
```

### 15.2 Refactoring Recommendations

**For Future Scaling**:
1. Extract components into separate files
2. Create custom hooks:
   - `useStorage()` for storage operations
   - `useAnalysis()` for API calls
   - `useGrainEffect()` for canvas animation
3. Separate business logic from UI
4. Create configuration file for constants
5. Add TypeScript for type safety

---

## 16. Maintenance and Updates

### 16.1 Dependency Updates

**Regular Updates**:
- React: Minor versions quarterly
- Recharts: As needed for bug fixes
- Lucide React: Monthly for new icons
- Vite: Minor versions quarterly

**Security Updates**:
- Monitor `npm audit`
- Update vulnerable packages immediately
- Test after security updates

### 16.2 API Changes

**Monitoring**:
- Subscribe to Anthropic API changelog
- Test with new model versions
- Maintain backward compatibility

**Versioning**:
- Use specific model versions in code
- Document model version changes
- Test analysis quality with updates

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | Jan 1, 2026 | Claude AI | Initial technical specification |

---

**Document Status**: Final  
**Next Review**: March 1, 2026  
**Maintained By**: Development Team
