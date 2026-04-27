import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not set in .env.local" }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const { message, context } = await req.json()

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" })

    const { tasks, events, risks } = context

    const contextText = `
CURRENT STARTUP STATE:
=== CHAOS STREAM EVENTS ===
${events.map((e: { source: string; title: string; description: string; type: string; time: string }) => `- [${e.type.toUpperCase()}] ${e.title} (${e.source}, ${e.time}): ${e.description}`).join("\n")}

=== PENDING TASKS ===
${tasks.filter((t: { status: string }) => t.status === "pending").map((t: { title: string; description: string }) => `- ${t.title}: ${t.description}`).join("\n") || "None"}

=== ACTIVE RISKS ===
${risks.filter((r: { resolved: boolean }) => !r.resolved).map((r: { level: string; title: string; description: string }) => `- [${r.level.toUpperCase()}] ${r.title}: ${r.description}`).join("\n") || "None"}
`

    const systemPrompt = `You are FounderPilot — a brilliant AI co-pilot for early-stage startup founders. You have full context of the startup's current situation from their live event feed, pending tasks, and active risks (provided below).

Your role: Give sharp, specific, actionable advice. You know the founder's exact situation. Reference specific events, tasks, and risks by name when relevant. Be concise but insightful — like a knowledgeable advisor, not a generic chatbot.

${contextText}

Now answer the founder's question:`

    const result = await model.generateContent(`${systemPrompt}\n\nFounder: ${message}`)
    const response = await result.response
    const text = response.text()

    return NextResponse.json({ reply: text })
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error("Gemini chat error:", msg)

    if (msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("Too Many")) {
      return NextResponse.json({
        reply: "⚠️ Gemini API quota exceeded on the free tier. The AI chat will be available once you set up a new Google Cloud project with a fresh API key. In the meantime, use the AI Briefing page — it works with local analysis."
      }, { status: 200 })
    }

    return NextResponse.json(
      { error: `Gemini API failed: ${msg}` },
      { status: 500 }
    )
  }
}
