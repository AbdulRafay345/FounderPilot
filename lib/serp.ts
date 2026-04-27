export interface SerpSearchResult {
  title: string
  link: string
  snippet: string
  source?: string
  date?: string
  price?: string
}

export async function searchMarketData(query: string): Promise<SerpSearchResult[]> {
  const apiKey = process.env.SERP_API_KEY
  if (!apiKey) {
    throw new Error("SERP_API_KEY is not configured")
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
      throw new Error(`SerpApi error: ${response.statusText}`)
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

    // If it's a shopping query or has price info in snippets, we could extract more
    return results
  } catch (error) {
    console.error("Search error:", error)
    return []
  }
}
