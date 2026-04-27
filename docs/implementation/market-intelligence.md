# Market Intelligence & Competitive Monitoring

FounderPilot's Market Intelligence engine provides founders with real-time visibility into their industry, competitors, and the fast-moving AI ecosystem.

## How it Works

### 1. Real-time Search Integration
We use **SerpApi** to perform live Google searches. This allows us to bypass the static knowledge cut-offs of standard LLMs and access the most current data on:
- API pricing changes
- New model releases (e.g., Llama 3.3, Gemini 1.5 updates)
- Competitor product announcements

### 2. AI-Native Analysis (Groq)
Once search results are fetched, the user can trigger an "AI Analysis."
- **Engine**: Groq (Llama-3.3-70b-versatile)
- **Logic**: The AI reviews the top snippets and links, looking for specific "signals"—either threats (competitor price cuts, feature parity) or opportunities (new APIs, market gaps).

### 3. Market Signals Radar
Processed intelligence is saved as **Market Signals**. 
- **Threats**: Flagged in red, these require immediate founder attention.
- **Opportunities**: Flagged in green, these suggest potential pivot or optimization points.
- **News**: General industry shifts.

## Implementation Details

### API Route: `/api/serp`
Fetches organic search results from SerpApi.
```typescript
const params = new URLSearchParams({
  q: query,
  api_key: apiKey,
  engine: "google",
  num: "5"
})
```

### Analysis Logic
The `IntelligencePage` sends the search context to `/api/ai/chat`. The AI is instructed to return a structured analysis of the competitive landscape.

## Why this is AI-Native
This feature is not a simple news feed. It combines:
1. **Real-time scraping** (SerpApi)
2. **Contextual understanding** (LLM)
3. **Strategic filtering** (Categorizing into Threats vs. Opportunities)

This directly addresses the "Technical Co-founder's Specific Problem" in the hackathon brief: filtering the noise of the fast-moving AI landscape to surface the two or three things that actually matter.
