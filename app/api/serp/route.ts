import { NextResponse } from "next/server"
import { searchMarketData } from "@/lib/serp"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")

  if (!query) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 })
  }

  try {
    const results = await searchMarketData(query)
    return NextResponse.json({ results })
  } catch (error) {
    console.error("SerpApi Route Error:", error)
    const message = error instanceof Error ? error.message : "Failed to fetch search results"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
