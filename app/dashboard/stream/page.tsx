"use client"

import { useAppStore } from "@/lib/store"
import { CreditCard, Mail, Github, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

const iconMap: Record<string, any> = {
  CreditCard,
  Mail,
  Github,
  CheckCircle2,
  AlertCircle
}

const colorMap = {
  alert: "bg-red-50 text-red-600",
  warning: "bg-yellow-50 text-yellow-600",
  error: "bg-purple-50 text-purple-600",
  success: "bg-gray-200 text-gray-600"
}

export default function ChaosStreamPage() {
  const { events, resetState } = useAppStore()

  return (
    <div className="max-w-4xl mx-auto font-sans">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">The Chaos Stream</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live feed of all events detected across your integrations.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={resetState}>
          <RefreshCw className="mr-2 h-4 w-4" /> Reset Demo
        </Button>
      </div>

      <div className="space-y-4">
        {events.map(event => {
          const Icon = iconMap[event.icon] || AlertCircle
          const colorClass = colorMap[event.type] || "bg-gray-100 text-gray-500"

          return (
            <div key={event.id} className={`bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-all ${event.type === 'success' ? 'opacity-70' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className={`${colorClass} p-2 rounded-full`}>
                    <Icon size={18} />
                  </div>
                  <h5 className="font-medium text-gray-900">{event.title}</h5>
                </div>
                <span className="text-xs font-medium text-gray-400">{event.time}</span>
              </div>
              <p className="text-sm text-gray-600 mt-2 pl-12">
                {event.description}
              </p>
            </div>
          )
        })}
        {events.length === 0 && (
          <div className="text-center p-12 text-gray-500 border border-dashed rounded-lg">
            No chaos detected today. You are doing great!
          </div>
        )}
      </div>
    </div>
  )
}
