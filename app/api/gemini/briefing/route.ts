import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not set in .env.local" }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const { events } = await req.json()

    if (!events || events.length === 0) {
      return NextResponse.json({ error: "No events provided" }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" })

    const eventsText = events
      .map(
        (e: { source: string; title: string; description: string; type: string; time: string }) =>
          `- [${e.type.toUpperCase()}] ${e.title} (${e.source}, ${e.time}): ${e.description}`
      )
      .join("\n")

    const prompt = `You are FounderPilot, an AI operating system for early-stage startups.

Below is the raw "Chaos Stream" — a live feed of events happening across a startup's tools (Stripe, Gmail, GitHub, Zendesk, etc.):

${eventsText}

Based on these events, generate EXACTLY 5 high-priority tasks for the founder to act on TODAY. Each task must:
1. Be specific, verb-driven, and actionable (e.g., "Reply to Sarah", not "Check email")
2. Include a concise reason WHY it matters right now (1-2 sentences)
3. For email/followup tasks, include a short pre-drafted AI reply (2-3 sentences, professional tone)
4. Have a type: one of "email", "rollback", "pause", or "followup"

Also generate 3 risk assessments for the Risk Radar:
- 1 Critical risk (immediate danger)
- 1 Warning risk (needs attention soon)  
- 1 OK status (something going well)

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "tasks": [
    {
      "id": "t1",
      "title": "string",
      "description": "string",
      "draft": "string or null",
      "status": "pending",
      "type": "email | rollback | pause | followup"
    }
  ],
  "risks": [
    {
      "id": "r1",
      "level": "critical | warning | ok",
      "title": "string",
      "description": "string",
      "resolved": false
    }
  ]
}`

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    // Strip markdown code fences if present
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
    const parsed = JSON.parse(cleaned)

    return NextResponse.json(parsed)
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error("Gemini briefing error:", msg)

    // Return quota errors as 200 with a flag so the client can fall back gracefully
    if (msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("Too Many")) {
      return NextResponse.json({ quotaExceeded: true, error: "Gemini quota exceeded — using local analysis" }, { status: 200 })
    }

    return NextResponse.json(
      { error: `Gemini API failed: ${msg}` },
      { status: 500 }
    )
  }
}
