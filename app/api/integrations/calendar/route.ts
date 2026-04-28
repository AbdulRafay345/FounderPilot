import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"

export async function GET(req: NextRequest) {
  const accessToken = req.headers.get("x-access-token")
  if (!accessToken) {
    return NextResponse.json({ error: "No access token" }, { status: 401 })
  }

  try {
    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })
    const calendar = google.calendar({ version: "v3", auth })

    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)

    const res = await calendar.events.list({
      calendarId: "primary",
      timeMin: now.toISOString(),
      timeMax: tomorrow.toISOString(),
      maxResults: 8,
      singleEvents: true,
      orderBy: "startTime",
    })

    const items = res.data.items || []
    const events = items.map(item => {
      const start = item.start?.dateTime || item.start?.date || ""
      const startDate = new Date(start)
      const timeAgo = getTimeUntil(startDate)
      const attendees = item.attendees?.length || 0
      const isImportant = attendees > 2 || (item.summary || "").toLowerCase().includes("investor") ||
        (item.summary || "").toLowerCase().includes("demo") ||
        (item.summary || "").toLowerCase().includes("pitch")

      return {
        id: `cal-${item.id}`,
        source: "calendar",
        icon: "Calendar",
        title: `Meeting: ${(item.summary || "Untitled").slice(0, 50)}`,
        time: timeAgo,
        description: `${item.summary} — ${attendees} attendee${attendees !== 1 ? "s" : ""}${item.location ? ` @ ${item.location}` : ""}`,
        type: isImportant ? "warning" : "success",
      }
    })

    return NextResponse.json({ events })
  } catch (err) {
    const e = err as { message?: string; response?: { data?: { error?: { message?: string } } } }
    const msg = e?.response?.data?.error?.message || e?.message || String(err)
    console.error("Calendar fetch error:", msg)

    const lower = msg.toLowerCase()
    if (lower.includes("invalid authentication credentials") || lower.includes("login required") || lower.includes("invalid_grant")) {
      return NextResponse.json(
        {
          code: "SESSION_EXPIRED",
          error: "Google session expired. Disconnect and reconnect Google from Integrations.",
        },
        { status: 401 },
      )
    }

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const accessToken = req.headers.get("x-access-token")
  if (!accessToken) {
    return NextResponse.json({ error: "No access token" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const title = String(body?.title || "").trim()
    const description = String(body?.description || "").trim()
    const location = String(body?.location || "").trim()
    const startIso = String(body?.start || "")
    const endIso = String(body?.end || "")

    if (!title || !startIso || !endIso) {
      return NextResponse.json({ error: "title, start and end are required" }, { status: 400 })
    }

    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })
    const calendar = google.calendar({ version: "v3", auth })

    const insertRes = await calendar.events.insert({
      calendarId: "primary",
      requestBody: {
        summary: title,
        description: description || undefined,
        location: location || undefined,
        start: { dateTime: new Date(startIso).toISOString() },
        end: { dateTime: new Date(endIso).toISOString() },
      },
    })

    return NextResponse.json({
      ok: true,
      eventId: insertRes.data.id,
      htmlLink: insertRes.data.htmlLink,
    })
  } catch (err) {
    const e = err as { message?: string; response?: { data?: { error?: { message?: string } } } }
    const msg = e?.response?.data?.error?.message || e?.message || String(err)
    console.error("Calendar create error:", msg)

    if (msg.toLowerCase().includes("insufficient authentication scopes")) {
      return NextResponse.json(
        {
          code: "INSUFFICIENT_SCOPE",
          error: "Google Calendar write permission is missing. Disconnect and reconnect Google from Integrations.",
        },
        { status: 403 },
      )
    }

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

function getTimeUntil(date: Date): string {
  const now = new Date()
  const diff = Math.floor((date.getTime() - now.getTime()) / 1000)
  if (diff < 0) return "just passed"
  if (diff < 3600) return `in ${Math.floor(diff / 60)}m`
  if (diff < 86400) return `in ${Math.floor(diff / 3600)}h`
  return `in ${Math.floor(diff / 86400)}d`
}
