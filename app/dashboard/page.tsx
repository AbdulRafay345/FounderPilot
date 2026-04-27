"use client"

import { useAppStore } from "@/lib/store"
import { AlertCircle, CheckCircle2, Clock, Activity, Target, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import Link from "next/link"
import { useMemo } from "react"

export default function DashboardOverview() {
  const { tasks, events, risks, resolveRisk, isLoadingIntegrations } = useAppStore()

  const pendingTasks = tasks.filter(t => t.status === "pending")
  const completedTasks = tasks.filter(t => t.status === "completed")
  const activeRisks = risks.filter(r => !r.resolved)

  // Build chart data from real events grouped by hour
  const chartData = useMemo(() => {
    const hours: Record<string, { events: number; resolved: number }> = {}
    const now = new Date()

    // Seed last 7 hours
    for (let i = 6; i >= 0; i--) {
      const h = new Date(now.getTime() - i * 3600000)
      const label = h.getHours().toString().padStart(2, "0") + ":00"
      hours[label] = { events: 0, resolved: 0 }
    }

    // Count real events by hour
    events.forEach(e => {
      // parse "Xm ago", "Xh ago" etc back to approximate hour bucket
      const timeStr = e.time || ""
      let hoursAgo = 0
      if (timeStr.includes("m ago")) hoursAgo = 0
      else if (timeStr.includes("h ago")) hoursAgo = parseInt(timeStr) || 1
      else if (timeStr.includes("d ago")) hoursAgo = 24

      const bucket = new Date(now.getTime() - hoursAgo * 3600000)
      const label = bucket.getHours().toString().padStart(2, "0") + ":00"
      if (hours[label]) {
        hours[label].events += 1
        if (e.type === "success") hours[label].resolved += 1
      }
    })

    // If no real events, show meaningful demo data
    if (events.length === 0) {
      return [
        { time: "08:00", events: 3, resolved: 2 },
        { time: "09:00", events: 7, resolved: 4 },
        { time: "10:00", events: 12, resolved: 8 },
        { time: "11:00", events: 9, resolved: 9 },
        { time: "12:00", events: 15, resolved: 10 },
        { time: "13:00", events: 18, resolved: 13 },
        { time: "14:00", events: events.length || 4, resolved: completedTasks.length },
      ]
    }

    return Object.entries(hours).map(([time, v]) => ({ time, ...v }))
  }, [events, completedTasks.length])

  return (
    <div className="max-w-7xl mx-auto font-sans">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          System health and activity across your startup.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Pending Decisions</p>
              <h3 className="text-3xl font-semibold text-gray-900 mt-1">{pendingTasks.length}</h3>
            </div>
            <div className="bg-blue-50 text-blue-600 p-2 rounded-md">
              <Target size={20} />
            </div>
          </div>
          <div className="text-sm text-gray-500">
            <span className="text-green-600 font-medium">{completedTasks.length} completed</span> today
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Risks</p>
              <h3 className="text-3xl font-semibold text-gray-900 mt-1">{activeRisks.length}</h3>
            </div>
            <div className="bg-red-50 text-red-600 p-2 rounded-md">
              <AlertCircle size={20} />
            </div>
          </div>
          <div className="text-sm text-gray-500">
            {activeRisks.filter(r => r.level === 'critical').length} critical alerts
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Chaos Events</p>
              <h3 className="text-3xl font-semibold text-gray-900 mt-1 flex items-center gap-2">
                {events.length}
                {isLoadingIntegrations && <Loader2 className="h-5 w-5 animate-spin text-gray-400" />}
              </h3>
            </div>
            <div className="bg-purple-50 text-purple-600 p-2 rounded-md">
              <Activity size={20} />
            </div>
          </div>
          <div className="text-sm text-gray-500">
            {isLoadingIntegrations
              ? <span className="text-purple-500">Fetching live data…</span>
              : <><span className="text-green-600 font-medium">{events.filter(e => e.type === "success").length} resolved</span> · {events.filter(e => e.type !== "success").length} active</>
            }
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">System Status</p>
              <h3 className="text-xl font-semibold text-gray-900 mt-1 pt-1">All Systems Operational</h3>
            </div>
            <div className="bg-green-50 text-green-600 p-2 rounded-md">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="text-sm text-gray-500">
            Last updated just now
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-6">Chaos Volume vs Resolution</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
                />
                <Area type="monotone" dataKey="events" name="Total Events" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorEvents)" />
                <Area type="monotone" dataKey="resolved" name="Auto-Resolved" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Notifications / Risk Radar */}
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-base font-semibold text-gray-900">Active Notifications</h3>
            {activeRisks.length > 0 && (
              <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                {activeRisks.length} New
              </span>
            )}
          </div>
          <div className="flex-1 overflow-auto p-2">
            {activeRisks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 p-6 text-center">
                <CheckCircle2 size={32} className="mb-2 text-green-400" />
                <p className="text-sm">No active risks detected. You are all clear!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeRisks.map(risk => (
                  <div key={risk.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100 flex gap-3 group relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-1 h-full ${risk.level === 'critical' ? 'bg-red-500' : risk.level === 'warning' ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
                    <div className="shrink-0 mt-0.5 ml-1">
                      {risk.level === 'critical' && <AlertCircle size={16} className="text-red-500" />}
                      {risk.level === 'warning' && <Clock size={16} className="text-yellow-500" />}
                      {risk.level === 'ok' && <CheckCircle2 size={16} className="text-green-500" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{risk.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{risk.description}</p>
                    </div>
                    <button 
                      onClick={() => resolveRisk(risk.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-gray-400 hover:text-gray-900 px-2"
                    >
                      Dismiss
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-4 border-t border-gray-100 bg-gray-50/50 rounded-b-xl">
            <Button variant="outline" className="w-full text-sm" asChild>
              <Link href="/dashboard/briefing">
                Go to Daily Briefing <Target className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
