import { NextRequest, NextResponse } from "next/server"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_MODEL = "llama-3.3-70b-versatile"

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not set in .env.local" }, { status: 500 })
    }

    const { message, context } = await req.json()
    const { tasks, events, risks } = context

    const contextText = `
CURRENT STARTUP STATE:
=== CHAOS STREAM EVENTS ===
${events.map((e: { source: string; title: string; description: string; type: string; time: string }) =>
  `- [${e.type.toUpperCase()}] ${e.title} (${e.source}, ${e.time}): ${e.description}`
).join("\n") || "No events"}

=== PENDING TASKS ===
${tasks
  .filter((t: { status: string }) => t.status === "pending")
  .map((t: { title: string; description: string }) => `- ${t.title}: ${t.description}`)
  .join("\n") || "None"}

=== ACTIVE RISKS ===
${risks
  .filter((r: { resolved: boolean }) => !r.resolved)
  .map((r: { level: string; title: string; description: string }) => `- [${r.level.toUpperCase()}] ${r.title}: ${r.description}`)
  .join("\n") || "None"}`

    const systemPrompt = `You are FounderPilot — a sharp AI co-pilot for early-stage startup founders. You have full context of the startup's current situation from their live event feed, pending tasks, and active risks.

Give specific, actionable advice. Reference events, tasks, and risks by name when relevant. Be concise and direct — like a knowledgeable advisor, not a generic chatbot.

${contextText}`

    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: 0.5,
        max_tokens: 1024,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Groq API ${res.status}: ${errText}`)
    }

    const data = await res.json()
    const reply = data.choices?.[0]?.message?.content || "No response from Groq."

    return NextResponse.json({ reply })
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error("Groq chat error:", msg)
    return NextResponse.json({ error: `Groq API failed: ${msg}` }, { status: 500 })
  }
}
