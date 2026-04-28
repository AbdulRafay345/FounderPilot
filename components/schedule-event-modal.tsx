"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { CalendarPlus, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useAppStore } from "@/lib/store"
import { googleSessionMatchesFirebase } from "@/lib/integration-storage"

type ScheduleEventModalProps = {
  children?: React.ReactNode
  defaultTitle?: string
}

function toTimeAgo(date: Date): string {
  const now = new Date()
  const diff = Math.floor((date.getTime() - now.getTime()) / 60000)
  if (diff <= 0) return "now"
  if (diff < 60) return `in ${diff}m`
  if (diff < 24 * 60) return `in ${Math.floor(diff / 60)}h`
  return `in ${Math.floor(diff / (24 * 60))}d`
}

export default function ScheduleEventModal({ children, defaultTitle = "" }: ScheduleEventModalProps) {
  const { data: session } = useSession()
  const { addEvent, user } = useAppStore()
  const googleOk = googleSessionMatchesFirebase(session, user?.email)
  const [open, setOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)

  const now = React.useMemo(() => new Date(Date.now() + 30 * 60000), [])
  const defaultDate = now.toISOString().slice(0, 10)
  const defaultTime = now.toTimeString().slice(0, 5)

  const [title, setTitle] = React.useState(defaultTitle || "Follow-up meeting")
  const [date, setDate] = React.useState(defaultDate)
  const [time, setTime] = React.useState(defaultTime)
  const [durationMin, setDurationMin] = React.useState("30")
  const [location, setLocation] = React.useState("")
  const [notes, setNotes] = React.useState("")

  React.useEffect(() => {
    if (open && defaultTitle) {
      setTitle(defaultTitle)
    }
  }, [open, defaultTitle])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const start = new Date(`${date}T${time}:00`)
      if (Number.isNaN(start.getTime())) {
        throw new Error("Invalid date/time selected.")
      }
      const duration = Math.max(15, Number.parseInt(durationMin, 10) || 30)
      const end = new Date(start.getTime() + duration * 60000)

      const description = notes || "Scheduled from FounderPilot"
      const localEventId = `manual-cal-${Date.now()}`

      addEvent({
        id: localEventId,
        source: "calendar",
        icon: "Calendar",
        title: `Meeting: ${title}`,
        time: toTimeAgo(start),
        description: `${description}${location ? ` @ ${location}` : ""}`,
        type: "warning",
      })

      if (session?.accessToken && googleOk) {
        const res = await fetch("/api/integrations/calendar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-access-token": session.accessToken,
          },
          body: JSON.stringify({
            title,
            description,
            location,
            start: start.toISOString(),
            end: end.toISOString(),
          }),
        })
        const data = await res.json()
        if (!res.ok) {
          if (data.code === "INSUFFICIENT_SCOPE") {
            throw new Error("Google Calendar permission missing. Go to Integrations and reconnect Google, then try again.")
          }
          throw new Error(data.error || "Failed to create Google Calendar event.")
        }
        setSuccess("Event scheduled in Google Calendar and added to your dashboard.")
      } else {
        setSuccess("Event scheduled in your dashboard. Connect Google to sync to Calendar.")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not schedule event.")
    } finally {
      setSaving(false)
    }
  }

  const trigger = children ?? (
    <Button variant="outline">
      <CalendarPlus className="h-4 w-4 mr-2" />
      Schedule Event
    </Button>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Schedule Event</DialogTitle>
          <DialogDescription>Create an event quickly. If Google is connected, this also syncs to your calendar.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="se-title">Title</Label>
            <Input id="se-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="se-date">Date</Label>
              <Input id="se-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="se-time">Time</Label>
              <Input id="se-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="se-duration">Duration (minutes)</Label>
              <Input id="se-duration" type="number" min={15} step={15} value={durationMin} onChange={(e) => setDurationMin(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="se-location">Location (optional)</Label>
              <Input id="se-location" placeholder="Google Meet / office / link" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="se-notes">Notes (optional)</Label>
            <Textarea id="se-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Agenda, attendees, talking points..." />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-green-700">{success}</p>}

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scheduling...</> : "Create Event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
