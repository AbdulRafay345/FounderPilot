export interface SerpSearchResult {
  title: string
  link: string
  snippet: string
  source?: string
  date?: string
  price?: string
}

export async function searchMarketData(query: string): Promise<SerpSearchResult[]> {
  const apiKey = process.env.SERP_API_KEY || process.env.SERPAPI_API_KEY
  if (!apiKey) {
    throw new Error("SerpApi key is not configured. Set SERP_API_KEY (or SERPAPI_API_KEY) in .env.local.")
  }

  const params = new URLSearchParams({
    q: query,
    api_key: apiKey,
    engine: "google",
    num: "5"
  })

  try {
    const response = await fetch(`https://serpapi.com/search.json?${params.toString()}`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    })

    if (!response.ok) {
      const body = await response.text()
      throw new Error(`SerpApi error (${response.status}): ${body || response.statusText}`)
    }

    const data = await response.json()
    
    // Extract organic results
    const results = (data.organic_results || []).map((res: any) => ({
      title: res.title,
      link: res.link,
      snippet: res.snippet,
      source: res.displayed_link,
      date: res.date
    }))

    return results
  } catch (error) {
    console.error("Search error:", error)
    throw error instanceof Error ? error : new Error("Failed to fetch search results from SerpApi")
  }
}
