"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Calendar as CalendarIcon, Clock, MapPin, Users, Loader2, AlertCircle, Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/lib/store"
import { googleSessionMatchesFirebase } from "@/lib/integration-storage"

export default function CalendarPage() {
  const { data: session } = useSession()
  const { user, events, setEvents } = useAppStore()
  const googleOk = googleSessionMatchesFirebase(session, user?.email)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const calendarEvents = events.filter(e => e.source === "calendar")

  useEffect(() => {
    if (session?.accessToken && googleOk && calendarEvents.length === 0) {
      fetchCalendar()
    }
  }, [session, googleOk, calendarEvents.length])

  const fetchCalendar = async () => {
    if (!session?.accessToken || !googleOk) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/integrations/calendar", {
        headers: {
          "x-access-token": session.accessToken,
        },
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      if (data.events) {
        // Merge with existing events, avoiding duplicates
        const newEvents = data.events.filter((ne: any) => !events.some(e => e.id === ne.id))
        setEvents([...newEvents, ...events])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch calendar")
    } finally {
      setLoading(false)
    }
  }

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const currentDate = new Date()
  const monthName = currentDate.toLocaleString('default', { month: 'long' })
  const year = currentDate.getFullYear()

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Founder Calendar</h1>
          <p className="text-gray-500 mt-1">Manage your schedule and prepare for upcoming high-stakes meetings.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchCalendar} disabled={loading || !session?.accessToken || !googleOk}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CalendarIcon className="h-4 w-4 mr-2" />}
            Sync Google
          </Button>
          <Button size="sm" className="bg-black text-white hover:bg-gray-800">
            <Plus className="h-4 w-4 mr-2" /> New Event
          </Button>
        </div>
      </div>

      {(!session?.accessToken || !googleOk) && (
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-3 text-sm text-blue-800">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Google Calendar not connected</p>
            <p className="mt-0.5">Go to <strong>Integrations</strong> to connect your Google account and see your live schedule here.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar View (Mock) */}
        <Card className="lg:col-span-2 border-gray-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold">{monthName} {year}</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-px bg-gray-200 border border-gray-200 rounded-lg overflow-hidden">
              {days.map(day => (
                <div key={day} className="bg-gray-50 py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {day}
                </div>
              ))}
              {Array.from({ length: 31 }).map((_, i) => (
                <div key={i} className={`bg-white min-h-[80px] p-2 transition-colors hover:bg-gray-50 ${i + 1 === currentDate.getDate() ? "bg-blue-50/50" : ""}`}>
                  <span className={`text-sm font-medium ${i + 1 === currentDate.getDate() ? "text-blue-600 font-bold" : "text-gray-700"}`}>
                    {i + 1}
                  </span>
                  {/* Mock indicators for events */}
                  {(i + 1) % 7 === 0 && <div className="mt-1 h-1 w-full bg-red-400 rounded-full" />}
                  {(i + 1) % 4 === 0 && <div className="mt-1 h-1 w-full bg-blue-400 rounded-full" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-500" />
            Agenda
          </h2>

          <div className="space-y-3">
            {calendarEvents.length > 0 ? (
              calendarEvents.map((event) => (
                <Card key={event.id} className="border-gray-100 hover:border-gray-300 transition-all shadow-none">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-gray-900">{event.title.replace("Meeting: ", "")}</h3>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3" />
                          <span>Today, {event.time}</span>
                        </div>
                        {event.description.includes("@") && (
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate">{event.description.split("@")[1].trim()}</span>
                          </div>
                        )}
                      </div>
                      <div className={`shrink-0 h-2 w-2 rounded-full ${event.type === "warning" ? "bg-red-500" : "bg-blue-500"}`} />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="p-8 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                <p className="text-gray-400 text-sm italic">No synced events for today.</p>
              </div>
            )}
            
            {/* Sample hardcoded events if none from API */}
            {calendarEvents.length === 0 && (
              <>
                <Card className="border-gray-100 shadow-none bg-gray-50/50">
                  <CardContent className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900">Investor Sync: Sequoia</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                      <Clock className="h-3 w-3" /> <span>2:00 PM - 3:00 PM</span>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-gray-100 shadow-none bg-gray-50/50">
                  <CardContent className="p-4">
                    <h3 className="text-sm font-semibold text-gray-900">Product Demo: TechFlow</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                      <Clock className="h-3 w-3" /> <span>4:30 PM - 5:00 PM</span>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
          
          <Card className="bg-black text-white border-none shadow-lg mt-6">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                Preparation Note
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-400 leading-relaxed">
                FounderPilot has analysed your last 3 threads with Sarah (Sequoia). She will likely ask about the recent churn spike in M2.
              </p>
              <Button variant="link" className="text-white text-xs p-0 h-auto mt-2 hover:no-underline font-bold">
                View Pre-Meeting Brief →
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
