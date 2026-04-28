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
    const gmail = google.gmail({ version: "v1", auth })

    // Fetch up to 20 unread emails
    const listRes = await gmail.users.messages.list({
      userId: "me",
      maxResults: 20,
      q: "is:unread -category:promotions -category:social",
    })

    const messages = listRes.data.messages || []
    const events = []

    for (const msg of messages.slice(0, 15)) {
      const detail = await gmail.users.messages.get({
        userId: "me",
        id: msg.id!,
        format: "metadata",
        metadataHeaders: ["From", "Subject", "Date", "Message-ID", "Reply-To"],
      })

      const headers = detail.data.payload?.headers || []
      const subject = headers.find(h => h.name === "Subject")?.value || "No subject"
      const from = headers.find(h => h.name === "From")?.value || "Unknown sender"
      const date = headers.find(h => h.name === "Date")?.value || ""
      const messageId = headers.find(h => h.name === "Message-ID")?.value || ""
      const replyTo = headers.find(h => h.name === "Reply-To")?.value || from

      const emailMatch = from.match(/<(.+?)>/)
      const fromEmail = emailMatch ? emailMatch[1] : from.trim()
      const replyToMatch = replyTo.match(/<(.+?)>/)
      const replyToEmail = replyToMatch ? replyToMatch[1] : replyTo.trim()

      const subjectLower = subject.toLowerCase()
      const isUrgent = subjectLower.includes("urgent") || subjectLower.includes("asap") ||
        subjectLower.includes("investor") || subjectLower.includes("follow up") ||
        subjectLower.includes("payment") || subjectLower.includes("overdue")
      const isWarning = subjectLower.includes("re:") || subjectLower.includes("question") ||
        subjectLower.includes("meeting") || subjectLower.includes("call")

      events.push({
        id: `gmail-${msg.id}`,
        source: "gmail",
        icon: "Mail",
        title: `Gmail: ${subject.slice(0, 50)}`,
        time: getTimeAgo(new Date(date)),
        description: `From: ${from.replace(/<.*>/, "").trim()} — "${subject}"${detail.data.snippet ? ` • ${detail.data.snippet.slice(0, 120)}` : ""}`,
        type: isUrgent ? "alert" : isWarning ? "warning" : "success",
        meta: {
          messageId: msg.id,
          threadId: detail.data.threadId,
          gmailMessageId: messageId,
          fromEmail,
          fromName: from.replace(/<.*>/, "").trim(),
          subject,
          replyTo: replyToEmail,
          snippet: detail.data.snippet || "",
          sentAt: date,
        },
      })
    }

    return NextResponse.json({ events })
  } catch (err) {
    const e = err as { message?: string; response?: { data?: { error?: { message?: string } } } }
    const msg = e?.response?.data?.error?.message || e?.message || String(err)
    console.error("Gmail fetch error:", msg)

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

function getTimeAgo(date: Date): string {
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}
