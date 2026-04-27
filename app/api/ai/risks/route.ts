import { NextRequest, NextResponse } from "next/server"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY not set" }, { status: 500 })
    }

    const { events } = await req.json()

    const prompt = `You are an AI Risk Analyst for a startup founder. Based on the following real-time events from their "Chaos Stream", identify exactly 3 high-priority risks.
    
    EVENTS:
    ${events.map((e: any) => `- ${e.title}: ${e.description} (${e.time})`).join("\n")}

    Return ONLY a JSON array of 3 objects with these keys:
    - id: string (starting with 'ai-r')
    - level: "critical" | "warning" | "ok"
    - title: string
    - description: string
    
    Example: [{"id":"ai-r1", "level":"critical", "title":"Deployment Failure", "description":"Main branch is broken"}]
    `

    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1, // Low temperature for consistent JSON
        response_format: { type: "json_object" }
      }),
    })

    const data = await res.json()
    // Extract the array from the JSON response
    const content = data.choices[0].message.content
    const parsed = JSON.parse(content)
    const risks = Array.isArray(parsed) ? parsed : Object.values(parsed)[0]

    return NextResponse.json({ risks: risks.slice(0, 3) })
  } catch (err) {
    console.error("Risk gen error:", err)
    return NextResponse.json({ error: "Failed to generate risks" }, { status: 500 })
  }
}
