"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useAppStore } from "@/lib/store"
import { googleSessionMatchesFirebase } from "@/lib/integration-storage"
import { Button } from "@/components/ui/button"
import ScheduleEventModal from "@/components/schedule-event-modal"
import { ArrowRight, Zap, CheckCircle2, Loader2, Sparkles, RefreshCw, AlertTriangle, Brain, Send, Link as LinkIcon } from "lucide-react"
import type { Task, Risk } from "@/lib/store"

function toRelativeTime(date: Date): string {
  const diffMin = Math.floor((date.getTime() - Date.now()) / 60000)
  if (diffMin <= 0) return "now"
  if (diffMin < 60) return `in ${diffMin}m`
  if (diffMin < 1440) return `in ${Math.floor(diffMin / 60)}h`
  return `in ${Math.floor(diffMin / 1440)}d`
}

function parseMeetingStartFromText(text: string, referenceDate?: Date): Date | null {
  const raw = text.toLowerCase()
  const now = referenceDate && !Number.isNaN(referenceDate.getTime()) ? new Date(referenceDate) : new Date()
  const monthMap: Record<string, number> = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11,
  }

  const buildValidDate = (year: number, monthIdx: number, day: number): Date | null => {
    if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return null
    const d = new Date(year, monthIdx, day, 10, 0, 0, 0)
    if (d.getFullYear() !== year || d.getMonth() !== monthIdx || d.getDate() !== day) return null
    return d
  }

  const extractExplicitDate = (): Date | null => {
    if (raw.includes("day after tomorrow")) {
      const d = new Date(now)
      d.setDate(d.getDate() + 2)
      d.setHours(10, 0, 0, 0)
      return d
    }
    if (raw.includes("tomorrow")) {
      const d = new Date(now)
      d.setDate(d.getDate() + 1)
      d.setHours(10, 0, 0, 0)
      return d
    }
    if (raw.includes("today")) {
      const d = new Date(now)
      d.setHours(10, 0, 0, 0)
      return d
    }

    // "May 12, 2026" or "May 12"
    const monthDay = raw.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,\s*(\d{4}))?\b/)
    if (monthDay) {
      const monthIdx = monthMap[monthDay[1]]
      const day = Number.parseInt(monthDay[2], 10)
      const year = monthDay[3] ? Number.parseInt(monthDay[3], 10) : now.getFullYear()
      const d = buildValidDate(year, monthIdx, day)
      if (d) return d
    }

    // "12 May 2026" or "12th May"
    const dayMonth = raw.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s*,?\s*(\d{4}))?\b/)
    if (dayMonth) {
      const day = Number.parseInt(dayMonth[1], 10)
      const monthIdx = monthMap[dayMonth[2]]
      const year = dayMonth[3] ? Number.parseInt(dayMonth[3], 10) : now.getFullYear()
      const d = buildValidDate(year, monthIdx, day)
      if (d) return d
    }

    // "2026-05-03" / "2026/05/03"
    const isoLikeDate = raw.match(/\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/)
    if (isoLikeDate) {
      const year = Number.parseInt(isoLikeDate[1], 10)
      const month = Number.parseInt(isoLikeDate[2], 10)
      const day = Number.parseInt(isoLikeDate[3], 10)
      const d = buildValidDate(year, month - 1, day)
      if (d) return d
    }

    // "03/05/2026", "03-05-2026", "03.05.2026", and short variants.
    const numericDate = raw.match(/\b(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?\b/)
    if (numericDate) {
      const a = Number.parseInt(numericDate[1], 10)
      const b = Number.parseInt(numericDate[2], 10)
      const yRaw = numericDate[3]
      const year = yRaw ? (yRaw.length === 2 ? 2000 + Number.parseInt(yRaw, 10) : Number.parseInt(yRaw, 10)) : now.getFullYear()

      // Unambiguous numeric date.
      if (a > 12 || b > 12) {
        const day = a > 12 ? a : b
        const month = a > 12 ? b : a
        const d = buildValidDate(year, month - 1, day)
        if (d) return d
      } else {
        // Ambiguous form (e.g. 03/05/2026): evaluate both dd/mm and mm/dd.
        const ddmm = buildValidDate(year, b - 1, a)
        const mmdd = buildValidDate(year, a - 1, b)

        if (ddmm && !mmdd) return ddmm
        if (mmdd && !ddmm) return mmdd
        if (ddmm && mmdd) {
          const nowTs = now.getTime()
          const ddmmFuture = ddmm.getTime() >= nowTs
          const mmddFuture = mmdd.getTime() >= nowTs

          // Prefer a future date over a past date.
          if (ddmmFuture && !mmddFuture) return ddmm
          if (mmddFuture && !ddmmFuture) return mmdd

          // If both are future/past, choose the closer one to now.
          const ddmmDist = Math.abs(ddmm.getTime() - nowTs)
          const mmddDist = Math.abs(mmdd.getTime() - nowTs)
          return ddmmDist <= mmddDist ? ddmm : mmdd
        }
      }
    }

    return null
  }

  const explicitDate = extractExplicitDate()

  const explicitDateMatch = raw.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?(?:\s+at\s+\d{1,2}(?::\d{2})?\s*(am|pm)?)?/)
  if (explicitDateMatch) {
    const token = explicitDateMatch[0]
    const hasTime = /\d{1,2}(?::\d{2})?\s*(am|pm)/.test(token)
    const dt = new Date(token.replace(/\bat\b/g, " "))
    if (!Number.isNaN(dt.getTime())) {
      if (hasTime) return dt
      // Date without explicit time -> default to 10:00 local
      dt.setHours(10, 0, 0, 0)
      return dt
    }
  }

  const dowNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
  const dowMatch = raw.match(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b(?:\s+at)?\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/)
  if (dowMatch) {
    const dayName = dowMatch[1]
    const hourRaw = Number.parseInt(dowMatch[2], 10)
    const minuteRaw = Number.parseInt(dowMatch[3] || "0", 10)
    const ampm = dowMatch[4]

    let hour = hourRaw % 12
    if (ampm === "pm") hour += 12

    const targetDow = dowNames.indexOf(dayName)
    if (targetDow >= 0) {
      const date = new Date(now)
      const delta = (targetDow - now.getDay() + 7) % 7 || 7
      date.setDate(now.getDate() + delta)
      date.setHours(hour, minuteRaw, 0, 0)
      return date
    }
  }

  const timeMatch = raw.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/)
  if (timeMatch) {
    const hourRaw = Number.parseInt(timeMatch[1], 10)
    const minuteRaw = Number.parseInt(timeMatch[2] || "0", 10)
    const ampm = timeMatch[3]
    let hour = hourRaw % 12
    if (ampm === "pm") hour += 12

    const date = explicitDate ? new Date(explicitDate) : new Date(now)
    if (!explicitDate && raw.includes("tomorrow")) {
      date.setDate(date.getDate() + 1)
    }
    date.setHours(hour, minuteRaw, 0, 0)
    if (!explicitDate && !raw.includes("tomorrow") && date.getTime() <= now.getTime()) {
      date.setDate(date.getDate() + 1)
    }
    return date
  }

  // 24-hour clock (e.g. 14:30)
  const time24Match = raw.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/)
  if (time24Match) {
    const hour = Number.parseInt(time24Match[1], 10)
    const minute = Number.parseInt(time24Match[2], 10)
    const date = explicitDate ? new Date(explicitDate) : new Date(now)
    if (!explicitDate && raw.includes("tomorrow")) date.setDate(date.getDate() + 1)
    date.setHours(hour, minute, 0, 0)
    if (!explicitDate && !raw.includes("tomorrow") && date.getTime() <= now.getTime()) {
      date.setDate(date.getDate() + 1)
    }
    return date
  }

  // "at 9" / "at 17"
  const atHourMatch = raw.match(/\bat\s+(\d{1,2})\b/)
  if (atHourMatch) {
    const hourGuess = Number.parseInt(atHourMatch[1], 10)
    if (hourGuess >= 0 && hourGuess <= 23) {
      const date = explicitDate ? new Date(explicitDate) : new Date(now)
      if (!explicitDate && raw.includes("tomorrow")) date.setDate(date.getDate() + 1)
      date.setHours(hourGuess, 0, 0, 0)
      if (!explicitDate && !raw.includes("tomorrow") && date.getTime() <= now.getTime()) {
        date.setDate(date.getDate() + 1)
      }
      return date
    }
  }

  return explicitDate
}

export default function BriefingPage() {
  const { data: session } = useSession()
  const { user, tasks, events, risks, addEvent, completeTask, setTasks, setEvents, setRisks, resetState } = useAppStore()
  const googleOk = googleSessionMatchesFirebase(session, user?.email)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAIMode, setIsAIMode] = useState(false)
  const [autoGenerated, setAutoGenerated] = useState(false)
  const [sendingId, setSendingId] = useState<string | null>(null)
  const [sentIds, setSentIds] = useState<Set<string>>(new Set())
  const [confirmingMeetingId, setConfirmingMeetingId] = useState<string | null>(null)
  const [scheduledMeetingIds, setScheduledMeetingIds] = useState<Set<string>>(new Set())

  const pendingTasks = tasks.filter(t => t.status === "pending")
  const completedTasks = tasks.filter(t => t.status === "completed")

  const hasRealEvents = events.some(e =>
    e.id.startsWith("gmail-") || e.id.startsWith("gh-") || e.id.startsWith("cal-")
  )

  // Only auto-generate if: real events exist AND no AI tasks have been generated yet
  // Check localStorage flag to avoid re-generating on every reload
  const hasPendingAiTasks = tasks.some(t => t.id.startsWith("ai-"))
  const hasCompletedTasks = tasks.some(t => t.status === "completed")
  const meetingKeywords = ["meeting", "call", "demo", "sync", "catch up", "discussion", "appointment", "zoom", "google meet"]
  const meetingEmailCandidates = events.filter((e) => {
    if (e.source !== "gmail") return false
    const haystack = `${e.title} ${e.description} ${e.meta?.subject || ""}`.toLowerCase()
    return meetingKeywords.some((keyword) => haystack.includes(keyword))
  })
  const derivedScheduledIds = new Set(
    events
      .filter((e) => e.id.startsWith("scheduled-"))
      .map((e) => e.id.replace(/^scheduled-/, "")),
  )
  const scheduledEmailEventIds = new Set([
    ...Array.from(derivedScheduledIds),
    ...Array.from(scheduledMeetingIds),
    ...events
      .filter((e) => e.source === "gmail" && (e.type === "success" || e.title.startsWith("Scheduled: ")))
      .map((e) => e.id),
  ])

  useEffect(() => {
    const storageKey = user?.uid ? `fp_scheduled_meetings:${user.uid}` : null
    if (!storageKey) {
      setScheduledMeetingIds(new Set())
      return
    }
    const raw = localStorage.getItem(storageKey)
    if (!raw) {
      setScheduledMeetingIds(new Set())
      return
    }
    try {
      const parsed = JSON.parse(raw) as string[]
      setScheduledMeetingIds(new Set(parsed))
    } catch {
      setScheduledMeetingIds(new Set())
    }
  }, [user?.uid])

  useEffect(() => {
    if (hasRealEvents && !autoGenerated && !isAIMode && !hasPendingAiTasks && !hasCompletedTasks) {
      setAutoGenerated(true)
      handleGenerateWithAI()
    } else if (hasPendingAiTasks || hasCompletedTasks) {
      // Tasks already exist from a previous generation — just show them
      setIsAIMode(true)
      setAutoGenerated(true)
    }
  }, [hasRealEvents, hasPendingAiTasks, hasCompletedTasks]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleGenerateWithAI = async () => {
    if (events.length === 0) return
    setIsGenerating(true)
    setError(null)
    try {
      const res = await fetch("/api/ai/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
      })
      const data = await res.json()

      if (!res.ok) {
        const msg = data.error || ""
        if (data.quotaExceeded || msg.includes("credits") || msg.includes("429")) {
          generateLocalBriefing()
          return
        }
        throw new Error(msg || "Failed to generate briefing")
      }

      // Enrich AI tasks with emailMeta from matching gmail events
      const enrichedTasks = (data.tasks || []).map((t: Task, i: number) => {
        const gmailEvent = events[i] || events.find(e => e.source === "gmail")
        if ((t.type === "email" || t.type === "followup") && gmailEvent?.meta) {
          return {
            ...t, emailMeta: {
              messageId: gmailEvent.meta.messageId,
              threadId: gmailEvent.meta.threadId,
              gmailMessageId: gmailEvent.meta.gmailMessageId,
              toEmail: gmailEvent.meta.replyTo || gmailEvent.meta.fromEmail,
              subject: gmailEvent.meta.subject,
            }
          }
        }
        return t
      })

      if (enrichedTasks.length) setTasks(enrichedTasks)
      if (data.risks?.length) setRisks(data.risks)
      setIsAIMode(true)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      // Fall back to local analysis if Grok is unavailable
      if (message.includes("credits") || message.includes("permission") || message.includes("429") || message.includes("quota")) {
        generateLocalBriefing()
      } else {
        setError(message)
      }
    } finally {
      setIsGenerating(false)
    }
  }

  const generateLocalBriefing = () => {
    const generatedTasks: Task[] = []
    const generatedRisks: Risk[] = []

    // Get currently completed task IDs so we don't re-add them as pending
    const completedIds = new Set(tasks.filter(t => t.status === "completed").map(t => t.id))

    events.forEach((e, i) => {
      if (generatedTasks.length >= 5) return
      const id = `ai-t${i + 1}`

      // Skip if this task was already completed
      if (completedIds.has(id)) return

      if (e.source === "gmail" && (e.type === "alert" || e.type === "warning")) {
        generatedTasks.push({
          id, status: "pending", type: "email",
          title: `Reply: ${e.title.replace("Gmail: ", "").slice(0, 50)}`,
          description: `${e.description} — Respond promptly to maintain the relationship.`,
          draft: `Hi ${e.meta?.fromName?.split(" ")[0] || "there"},\n\nThank you for reaching out. I wanted to follow up on your message and ensure we address this promptly. I'll get back to you with a full response shortly.\n\nBest regards`,
          emailMeta: {
            messageId: e.meta?.messageId,
            threadId: e.meta?.threadId,
            gmailMessageId: e.meta?.gmailMessageId,
            toEmail: e.meta?.replyTo || e.meta?.fromEmail,
            subject: e.meta?.subject,
          },
        })
        generatedRisks.push({
          id: `ai-r${generatedRisks.length + 1}`, resolved: false,
          level: "warning", title: "Unanswered Email",
          description: e.description.slice(0, 80),
        })
      } else if (e.source === "github" && e.type === "error") {
        generatedTasks.push({
          id, status: "pending", type: "rollback",
          title: `Fix: ${e.title.replace("GitHub ", "").slice(0, 50)}`,
          description: `${e.description} — This may be blocking users or deployments.`,
        })
        generatedRisks.push({
          id: `ai-r${generatedRisks.length + 1}`, resolved: false,
          level: "critical", title: "CI/CD Failure",
          description: e.description.slice(0, 80),
        })
      } else if (e.source === "calendar" && e.type === "warning") {
        generatedTasks.push({
          id, status: "pending", type: "followup",
          title: `Prepare for: ${e.title.replace("Meeting: ", "").slice(0, 45)}`,
          description: `${e.description} — Review agenda and prepare talking points.`,
        })
      } else if (e.source === "github" && e.type === "warning") {
        generatedTasks.push({
          id, status: "pending", type: "followup",
          title: `Review PR: ${e.title.replace("PR ", "").slice(0, 50)}`,
          description: `${e.description} — Review and merge or request changes.`,
        })
      } else if (e.type === "alert") {
        generatedTasks.push({
          id, status: "pending", type: "pause",
          title: `Investigate: ${e.title.slice(0, 50)}`,
          description: `${e.description} — Requires immediate attention.`,
        })
        generatedRisks.push({
          id: `ai-r${generatedRisks.length + 1}`, resolved: false,
          level: "critical", title: e.title.slice(0, 50),
          description: e.description.slice(0, 80),
        })
      }
    })

    if (generatedTasks.length === 0 && completedIds.size === 0) {
      generatedTasks.push({
        id: "ai-t-default", status: "pending", type: "followup",
        title: "Review today's activity",
        description: "Go through your Chaos Stream and prioritise any outstanding items.",
      })
    }
    if (!generatedRisks.find(r => r.level === "ok")) {
      generatedRisks.push({
        id: "ai-r-ok", resolved: false, level: "ok",
        title: "Integrations Active",
        description: `${events.length} events fetched from your connected tools`,
      })
    }

    // Merge: keep completed tasks + add new pending ones
    const completedTasks = tasks.filter(t => t.status === "completed")
    setTasks([...generatedTasks, ...completedTasks])
    setRisks(generatedRisks)
    setIsAIMode(true)
  }

  const handleSend = async (task: Task) => {
    const isEmailTask = task.type === "email" || task.type === "followup"

    if (isEmailTask && task.emailMeta?.toEmail && session?.accessToken && googleOk && task.draft) {
      setSendingId(task.id)
      setError(null)
      try {
        const res = await fetch("/api/integrations/gmail-send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-access-token": session.accessToken,
          },
          body: JSON.stringify({
            to: task.emailMeta.toEmail,
            subject: task.emailMeta.subject,
            body: task.draft,
            threadId: task.emailMeta.threadId,
            gmailMessageId: task.emailMeta.gmailMessageId,
            messageId: task.emailMeta.messageId,
          }),
        })
        const data = await res.json()

        if (!res.ok) {
          if (data.code === "INSUFFICIENT_SCOPE") {
            setError("Gmail send permission not granted. Go to Integrations → Disconnect → Reconnect Google.")
          } else if (data.code === "SESSION_EXPIRED") {
            setError("Session expired. Go to Integrations → Disconnect → Reconnect Google.")
          } else {
            setError(data.error || "Failed to send email")
          }
          return
        }

        setSentIds(prev => new Set(prev).add(task.id))
        completeTask(task.id)
      } catch (err) {
        setError(`Network error: ${err instanceof Error ? err.message : "Unknown error"}`)
      } finally {
        setSendingId(null)
      }
    } else {
      // Log why we're falling back so we can debug
      if (isEmailTask) {
        const missing = []
        if (!task.emailMeta?.toEmail) missing.push("recipient email")
        if (!session?.accessToken || !googleOk) missing.push("Google session (same account as FounderPilot)")
        if (!task.draft) missing.push("draft text")
        if (missing.length > 0) {
          setError(`Cannot auto-send: missing ${missing.join(", ")}. Email marked as done locally only.`)
        }
      }
      completeTask(task.id)
    }
  }

  const handleReset = () => {
    setIsAIMode(false)
    setError(null)
    setAutoGenerated(false)
    setSentIds(new Set())
    resetState()
  }

  const confirmMeetingEvent = async (evt: typeof events[number]) => {
    if (scheduledEmailEventIds.has(evt.id)) return
    setConfirmingMeetingId(evt.id)
    setError(null)

    try {
      const textToParse = `${evt.meta?.subject || ""} ${evt.meta?.snippet || ""} ${evt.title} ${evt.description}`
      const referenceDate = evt.meta?.sentAt ? new Date(evt.meta.sentAt) : undefined
      const parsedStart = parseMeetingStartFromText(textToParse, referenceDate)
      const start = parsedStart ?? new Date(Date.now() + 60 * 60 * 1000)
      const end = new Date(start.getTime() + 30 * 60 * 1000)
      const title = `Meeting: ${(evt.meta?.subject || evt.title.replace("Gmail: ", "") || "Follow-up").slice(0, 60)}`
      const description = evt.description || "Auto-created from meeting email in AI Briefing."

      if (session?.accessToken && googleOk) {
        const res = await fetch("/api/integrations/calendar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-access-token": session.accessToken,
          },
          body: JSON.stringify({
            title: title.replace("Meeting: ", ""),
            description,
            location: "",
            start: start.toISOString(),
            end: end.toISOString(),
          }),
        })
        const data = await res.json()
        if (!res.ok) {
          if (data.code === "INSUFFICIENT_SCOPE") {
            throw new Error("Google Calendar permission missing. Go to Integrations and reconnect Google, then confirm again.")
          }
          throw new Error(data.error || "Failed to create event in Google Calendar.")
        }
        if (user?.uid && data?.eventId) {
          const mapKey = `fp_scheduled_meeting_calendar_map:${user.uid}`
          const existingMapRaw = localStorage.getItem(mapKey)
          const existingMap = existingMapRaw ? (JSON.parse(existingMapRaw) as Record<string, string>) : {}
          existingMap[evt.id] = data.eventId as string
          localStorage.setItem(mapKey, JSON.stringify(existingMap))
        }
      }

      setEvents(
        (() => {
          const updated = events.map((e) =>
            e.id === evt.id
              ? {
                  ...e,
                  type: "success" as const,
                  title: e.title.startsWith("Scheduled: ") ? e.title : `Scheduled: ${e.title.replace(/^Gmail:\s*/, "")}`,
                }
              : e,
          )
          if (!updated.some((e) => e.id === `scheduled-${evt.id}`)) {
            updated.unshift({
              id: `scheduled-${evt.id}`,
              source: "calendar",
              icon: "Calendar",
              title: `Scheduled: ${title.replace("Meeting: ", "")}`,
              time: toRelativeTime(start),
              description: `${description} • Added to calendar`,
              type: "success",
            })
          }
          return updated
        })(),
      )

      setScheduledMeetingIds((prev) => {
        const next = new Set(prev)
        next.add(evt.id)
        if (user?.uid) {
          localStorage.setItem(`fp_scheduled_meetings:${user.uid}`, JSON.stringify(Array.from(next)))
        }
        return next
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not confirm meeting event.")
    } finally {
      setConfirmingMeetingId(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto font-sans">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 flex items-center gap-2">
            <Zap className="h-6 w-6 text-gray-700" />
            {isAIMode ? "AI-Generated Briefing" : "Today's Founder Briefing"}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            {isAIMode
              ? `Analysed ${events.length} live events from your integrations.`
              : "The top tasks you MUST do today, distilled from your live data."}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ScheduleEventModal>
            <Button variant="outline" size="sm">
              Schedule Event
            </Button>
          </ScheduleEventModal>
          {isAIMode && (
            <Button variant="outline" size="sm" onClick={handleReset} className="text-gray-500 gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" /> Reset
            </Button>
          )}
          <Button
            size="sm"
            onClick={handleGenerateWithAI}
            disabled={isGenerating || events.length === 0}
            className="bg-black text-white hover:bg-gray-800 gap-2"
          >
            {isGenerating
              ? <><Loader2 className="h-4 w-4 animate-spin" /> Analysing…</>
              : <><Sparkles className="h-4 w-4" /> {isAIMode ? "Re-generate" : "Generate Briefing"}</>
            }
          </Button>
        </div>
      </div>

      {/* No events warning */}
      {events.length === 0 && (
        <div className="mb-6 flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-sm text-yellow-800">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">No live data yet</p>
            <p className="text-xs mt-0.5">Go to <strong>Integrations</strong> and fetch your Gmail, Calendar, and GitHub data first.</p>
          </div>
        </div>
      )}

      {/* AI Mode banner */}
      {isAIMode && (
        <div className="mb-6 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700">
          <Brain className="h-4 w-4 shrink-0 text-gray-500" />
          <span>
            <strong>Grok AI-analysed</strong> from {events.length} live events.
            {session?.accessToken && googleOk
              ? " Email replies will be sent directly from your Gmail."
              : " Connect Google on Integrations (same email as this account) to enable auto-send."}
          </span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Error</p>
            <p className="mt-0.5 text-red-600 text-xs">{error}</p>
          </div>
        </div>
      )}

      {/* Pending Tasks */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mb-8">
        <div className="bg-gray-50/80 p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            Pending Decisions
            <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {pendingTasks.length}
            </span>
          </h3>
          {isGenerating && (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Analysing…
            </span>
          )}
        </div>

        <div className="divide-y divide-gray-100">
          {isGenerating && (
            <div className="p-10 text-center text-gray-400">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-gray-300" />
              <p className="text-sm">Analysing {events.length} events from your integrations…</p>
            </div>
          )}

          {!isGenerating && pendingTasks.map((task, index) => {
            const isEmailTask = task.type === "email" || task.type === "followup"
            const canAutoSend =
              isEmailTask && !!task.emailMeta?.toEmail && !!session?.accessToken && googleOk && !!task.draft
            const isSending = sendingId === task.id
            const wasSent = sentIds.has(task.id)

            return (
              <div key={task.id} className="p-6 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 bg-black text-white font-medium w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-gray-900 text-sm">{task.title}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        task.type === "email" ? "bg-blue-50 text-blue-700" :
                        task.type === "rollback" ? "bg-red-50 text-red-700" :
                        task.type === "pause" ? "bg-orange-50 text-orange-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>
                        {task.type}
                      </span>
                      {canAutoSend && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 font-medium flex items-center gap-1">
                          <Send className="h-2.5 w-2.5" /> auto-send ready
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-500 mt-1">{task.description}</p>

                    {isEmailTask && task.emailMeta?.toEmail && (
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <LinkIcon className="h-3 w-3" /> To: {task.emailMeta.toEmail}
                      </p>
                    )}

                    {/* Debug: show why auto-send is not available */}
                    {isEmailTask && !canAutoSend && (
                      <p className="text-xs text-orange-400 mt-1">
                        {!task.emailMeta?.toEmail && "⚠ No recipient — re-fetch integrations to reload email metadata. "}
                        {(!session?.accessToken || !googleOk) && "⚠ Connect Google (same email as this account) on Integrations. "}
                        {!task.draft && "⚠ No draft text. "}
                      </p>
                    )}

                    {task.draft && (
                      <div className="mt-4 bg-gray-50 border border-gray-200 p-4 rounded-lg">
                        <p className="text-xs text-gray-400 font-medium mb-1 flex items-center gap-1">
                          <Sparkles className="h-3 w-3" /> AI-drafted reply
                        </p>
                        <p className="text-sm text-gray-600 font-serif italic whitespace-pre-line">
                          &ldquo;{task.draft}&rdquo;
                        </p>
                      </div>
                    )}

                    <div className="mt-4 flex items-center gap-3">
                      <Button
                        size="sm"
                        className="bg-black text-white hover:bg-gray-800 rounded-full"
                        onClick={() => handleSend(task)}
                        disabled={isSending}
                      >
                        {isSending ? (
                          <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending…</>
                        ) : wasSent ? (
                          <><CheckCircle2 className="h-4 w-4 mr-2" /> Sent</>
                        ) : canAutoSend ? (
                          <><Send className="h-4 w-4 mr-2" /> 1-Click Send</>
                        ) : isEmailTask ? (
                          <><ArrowRight className="h-4 w-4 mr-2" /> Mark Sent</>
                        ) : (
                          <><CheckCircle2 className="h-4 w-4 mr-2" /> Execute Action</>
                        )}
                      </Button>
                      {task.draft && (
                        <Button size="sm" variant="ghost" className="text-gray-500">Edit Draft</Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {!isGenerating && pendingTasks.length === 0 && (
            <div className="p-10 text-center text-gray-500">
              <CheckCircle2 className="h-8 w-8 text-green-400 mx-auto mb-2" />
              <p className="text-sm">All caught up — no pending decisions.</p>
            </div>
          )}
        </div>
      </div>

      {/* Meeting Emails */}
      {meetingEmailCandidates.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mb-8">
          <div className="bg-gray-50/80 p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Meeting Emails</h3>
            <p className="text-xs text-gray-500 mt-1">Detected from incoming emails. Confirm to auto-create an event instantly.</p>
          </div>
          <div className="divide-y divide-gray-100">
            {meetingEmailCandidates.map((evt) => {
              const confirming = confirmingMeetingId === evt.id
              const scheduled = scheduledEmailEventIds.has(evt.id)
              return (
                <div key={evt.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900">{evt.meta?.subject || evt.title.replace("Gmail: ", "")}</p>
                    <p className="text-xs text-gray-500 mt-1">{evt.description}</p>
                    {scheduled && (
                      <p className="text-xs text-green-700 mt-2 font-medium">Scheduled event created and synced to calendar.</p>
                    )}
                  </div>
                  <Button size="sm" variant={scheduled ? "secondary" : "default"} onClick={() => confirmMeetingEvent(evt)} disabled={confirming || scheduled}>
                    {confirming ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Confirming...</> : scheduled ? "Scheduled" : "Confirm Event"}
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Active Risks */}
      {risks.filter(r => !r.resolved).length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mb-8">
          <div className="bg-gray-50/80 p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              Risk Radar
              <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {risks.filter(r => !r.resolved && r.level === "critical").length} critical
              </span>
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {risks.filter(r => !r.resolved).map(risk => (
              <div key={risk.id} className="p-4 flex items-start gap-3 relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${
                  risk.level === "critical" ? "bg-red-500" :
                  risk.level === "warning" ? "bg-yellow-500" : "bg-green-500"
                }`} />
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-gray-900">{risk.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{risk.description}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                  risk.level === "critical" ? "bg-red-100 text-red-700" :
                  risk.level === "warning" ? "bg-yellow-100 text-yellow-700" :
                  "bg-green-100 text-green-700"
                }`}>
                  {risk.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl shadow-sm overflow-hidden opacity-70">
          <div className="bg-gray-100/80 p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-700">Completed Decisions ({completedTasks.length})</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {completedTasks.map(task => (
              <div key={task.id} className="p-4 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-700 line-through">{task.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
