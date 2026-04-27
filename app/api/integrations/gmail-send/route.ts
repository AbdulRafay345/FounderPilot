import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"

export async function POST(req: NextRequest) {
  const accessToken = req.headers.get("x-access-token")
  if (!accessToken) {
    return NextResponse.json({ error: "No access token — sign in with Google first" }, { status: 401 })
  }

  try {
    const { to, subject, body, threadId, gmailMessageId, messageId } = await req.json()

    if (!to || !body) {
      return NextResponse.json({ error: "Missing required fields: to, body" }, { status: 400 })
    }

    const auth = new google.auth.OAuth2()
    auth.setCredentials({ access_token: accessToken })
    const gmail = google.gmail({ version: "v1", auth })

    // Build RFC 2822 email
    const replySubject = subject?.startsWith("Re:") ? subject : `Re: ${subject || "Your message"}`

    const emailLines = [
      `To: ${to}`,
      `Subject: ${replySubject}`,
      `Content-Type: text/plain; charset=utf-8`,
      `MIME-Version: 1.0`,
    ]

    if (gmailMessageId) {
      emailLines.push(`In-Reply-To: ${gmailMessageId}`)
      emailLines.push(`References: ${gmailMessageId}`)
    }

    emailLines.push("", body)

    const raw = emailLines.join("\r\n")
    const encoded = Buffer.from(raw)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "")

    // Send the email
    const sendRes = await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encoded,
        ...(threadId ? { threadId } : {}),
      },
    })

    // Mark the original message as read after replying
    if (messageId) {
      try {
        await gmail.users.messages.modify({
          userId: "me",
          id: messageId,
          requestBody: { removeLabelIds: ["UNREAD"] },
        })
      } catch {
        // Non-critical — don't fail the whole request if mark-read fails
      }
    }

    return NextResponse.json({
      success: true,
      messageId: sendRes.data.id,
      threadId: sendRes.data.threadId,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error("Gmail send error:", msg)

    if (msg.includes("insufficientPermissions") || msg.includes("403") || msg.includes("scope")) {
      return NextResponse.json({
        error: "Gmail send permission not granted. Go to Integrations → Disconnect → Reconnect Google to grant send access.",
        code: "INSUFFICIENT_SCOPE"
      }, { status: 403 })
    }

    if (msg.includes("invalid_grant") || msg.includes("401")) {
      return NextResponse.json({
        error: "Session expired. Please reconnect Google on the Integrations page.",
        code: "SESSION_EXPIRED"
      }, { status: 401 })
    }

    return NextResponse.json({ error: `Failed to send: ${msg}` }, { status: 500 })
  }
}
