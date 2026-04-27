import { NextRequest, NextResponse } from "next/server"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_MODEL = "llama-3.3-70b-versatile"

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not set in .env.local" }, { status: 500 })
    }

    const { events } = await req.json()
    if (!events || events.length === 0) {
      return NextResponse.json({ error: "No events provided" }, { status: 400 })
    }

    const eventsText = events
      .map((e: { source: string; title: string; description: string; type: string; time: string }) =>
        `- [${e.type.toUpperCase()}] ${e.title} (${e.source}, ${e.time}): ${e.description}`
      )
      .join("\n")

    const prompt = `You are FounderPilot, an AI operating system for early-stage startups.

Below is the raw "Chaos Stream" — a live feed of events from a startup's tools (Gmail, GitHub, Calendar, Stripe, etc.):

${eventsText}

Generate EXACTLY 5 high-priority tasks for the founder to act on TODAY. Each task must:
1. Be specific and actionable (e.g. "Reply to Sarah", not "Check email")
2. Include a concise reason WHY it matters right now (1-2 sentences)
3. For email/followup tasks, include a short pre-drafted reply (2-3 sentences, professional tone)
4. Have a type: one of "email", "rollback", "pause", or "followup"

Also generate 3 risk assessments:
- 1 Critical risk (immediate danger)
- 1 Warning risk (needs attention soon)
- 1 OK status (something going well)

Return ONLY valid JSON, no markdown, no explanation:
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

    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 2048,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Groq API ${res.status}: ${errText}`)
    }

    const data = await res.json()
    const text = data.choices?.[0]?.message?.content || ""

    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
    const parsed = JSON.parse(cleaned)

    return NextResponse.json(parsed)
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error("Groq briefing error:", msg)

    if (msg.includes("429") || msg.includes("rate") || msg.includes("quota")) {
      return NextResponse.json({ quotaExceeded: true, error: "Groq rate limited — using local analysis" }, { status: 200 })
    }

    return NextResponse.json({ error: `Groq API failed: ${msg}` }, { status: 500 })
  }
}
