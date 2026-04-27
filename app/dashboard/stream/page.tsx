"use client"

import { useAppStore } from "@/lib/store"
import { CreditCard, Mail, Github, CheckCircle2, AlertCircle, RefreshCw, Calendar, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const iconMap: Record<string, React.ElementType> = {
  CreditCard,
  Mail,
  Github,
  CheckCircle2,
  AlertCircle,
  Calendar,
}

const colorMap = {
  alert: "bg-red-50 text-red-600",
  warning: "bg-yellow-50 text-yellow-600",
  error: "bg-purple-50 text-purple-600",
  success: "bg-gray-100 text-gray-600"
}

const sourceLabel: Record<string, string> = {
  gmail: "Gmail",
  github: "GitHub",
  calendar: "Calendar",
  stripe: "Stripe",
  zendesk: "Zendesk",
}

export default function ChaosStreamPage() {
  const { events, resetState, isLoadingIntegrations } = useAppStore()

  const hasRealData = events.some(e =>
    e.id.startsWith("gmail-") || e.id.startsWith("gh-") || e.id.startsWith("cal-")
  )

  return (
    <div className="max-w-4xl mx-auto font-sans">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">The Chaos Stream</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Live feed of all events detected across your integrations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/integrations">
              <Zap className="mr-2 h-4 w-4" /> Fetch Live Data
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={resetState}>
            <RefreshCw className="mr-2 h-4 w-4" /> Reset Demo
          </Button>
        </div>
      </div>

      {hasRealData && (
        <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-2.5 text-sm text-green-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Showing <strong>{events.length} real events</strong> from your connected integrations.
        </div>
      )}

      {isLoadingIntegrations && (
        <div className="mb-4 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5 text-sm text-blue-700">
          <RefreshCw className="h-4 w-4 animate-spin shrink-0" />
          Fetching live data from your integrations…
        </div>
      )}

      <div className="space-y-3">
        {events.map(event => {
          const Icon = iconMap[event.icon] || AlertCircle
          const colorClass = colorMap[event.type] || "bg-gray-100 text-gray-500"
          const label = sourceLabel[event.source] || event.source

          return (
            <div
              key={event.id}
              className={`bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-all ${event.type === "success" ? "opacity-80" : ""}`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-3">
                  <div className={`${colorClass} p-2 rounded-full`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900 text-sm">{event.title}</h5>
                    <span className="text-xs text-gray-400">{label}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    event.type === "alert" ? "bg-red-50 text-red-600" :
                    event.type === "error" ? "bg-purple-50 text-purple-600" :
                    event.type === "warning" ? "bg-yellow-50 text-yellow-600" :
                    "bg-gray-100 text-gray-500"
                  }`}>{event.type}</span>
                  <span className="text-xs font-medium text-gray-400">{event.time}</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2 pl-12">{event.description}</p>
            </div>
          )
        })}
        {events.length === 0 && !isLoadingIntegrations && (
          <div className="text-center p-12 text-gray-500 border border-dashed rounded-lg">
            <p className="mb-3">No events yet.</p>
            <Button asChild size="sm" className="bg-black text-white hover:bg-gray-800">
              <Link href="/dashboard/integrations">
                <Zap className="mr-2 h-4 w-4" /> Connect Integrations
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
