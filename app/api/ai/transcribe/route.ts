import { NextRequest, NextResponse } from "next/server"

const GROQ_WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions"

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not set" }, { status: 500 })
    }

    const formData = await req.formData()
    const file = formData.get("file") as Blob

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Prepare form data for Groq
    const groqFormData = new FormData()
    groqFormData.append("file", file, "audio.webm")
    groqFormData.append("model", "whisper-large-v3")
    groqFormData.append("response_format", "json")
    groqFormData.append("language", "en")

    const res = await fetch(GROQ_WHISPER_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
      body: groqFormData,
    })

    if (!res.ok) {
      const errText = await res.text()
      throw new Error(`Groq Whisper error ${res.status}: ${errText}`)
    }

    const data = await res.json()
    return NextResponse.json({ text: data.text })
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error("Transcription error:", msg)
    return NextResponse.json({ error: `Transcription failed: ${msg}` }, { status: 500 })
  }
}
