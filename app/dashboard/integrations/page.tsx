"use client"

import { useState, useEffect } from "react"
import { useSession, signIn, signOut } from "next-auth/react"
import { useAppStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Mail, Github, Calendar, CheckCircle2, Loader2, RefreshCw, AlertCircle, Zap } from "lucide-react"
import type { Event } from "@/lib/store"

export default function IntegrationsPage() {
  const { data: session } = useSession()
  const { setEvents, setIsLoadingIntegrations, isLoadingIntegrations, events } = useAppStore()

  // Detect expired/invalid token
  const tokenError = (session as { error?: string })?.error === "RefreshAccessTokenError"
  const [githubUsername, setGithubUsername] = useState("")
  const [savedGithub, setSavedGithub] = useState("")
  const [fetchStatus, setFetchStatus] = useState<Record<string, "idle" | "loading" | "done" | "error">>({})
  const [lastFetched, setLastFetched] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("fp_github_username")
    if (saved) { setGithubUsername(saved); setSavedGithub(saved) }
    const lf = localStorage.getItem("fp_last_fetched")
    if (lf) setLastFetched(lf)
  }, [])

  const setStatus = (key: string, status: "idle" | "loading" | "done" | "error") => {
    setFetchStatus(prev => ({ ...prev, [key]: status }))
  }

  const fetchAllIntegrations = async () => {
    setIsLoadingIntegrations(true)
    const allEvents: Event[] = []

    // --- Gmail + Calendar (need valid Google access token) ---
    if (session?.accessToken) {
      setStatus("gmail", "loading")
      try {
        const res = await fetch("/api/integrations/gmail", {
          headers: { "x-access-token": session.accessToken },
        })
        const data = await res.json()
        if (res.ok && data.events) { allEvents.push(...data.events); setStatus("gmail", "done") }
        else { console.error("Gmail error:", data.error); setStatus("gmail", "error") }
      } catch (e) { console.error(e); setStatus("gmail", "error") }

      setStatus("calendar", "loading")
      try {
        const res = await fetch("/api/integrations/calendar", {
          headers: { "x-access-token": session.accessToken },
        })
        const data = await res.json()
        if (res.ok && data.events) { allEvents.push(...data.events); setStatus("calendar", "done") }
        else { console.error("Calendar error:", data.error); setStatus("calendar", "error") }
      } catch (e) { console.error(e); setStatus("calendar", "error") }
    } else if (session && !session.accessToken) {
      // Session exists but no token — need to re-auth with proper scopes
      setStatus("gmail", "error")
      setStatus("calendar", "error")
      console.warn("Session found but no accessToken — re-sign in required")
    }

    // --- GitHub (no auth needed for public repos) ---
    if (savedGithub) {
      setStatus("github", "loading")
      try {
        const res = await fetch(`/api/integrations/github?username=${savedGithub}`)
        const data = await res.json()
        if (res.ok && data.events) { allEvents.push(...data.events); setStatus("github", "done") }
        else { console.error("GitHub error:", data.error); setStatus("github", "error") }
      } catch (e) { console.error(e); setStatus("github", "error") }
    }

    if (allEvents.length > 0) {
      setEvents(allEvents)
      localStorage.setItem("fa_events", JSON.stringify(allEvents))
    }

    const now = new Date().toLocaleTimeString()
    setLastFetched(now)
    localStorage.setItem("fp_last_fetched", now)
    setIsLoadingIntegrations(false)
  }

  const saveGithub = () => {
    localStorage.setItem("fp_github_username", githubUsername)
    setSavedGithub(githubUsername)
  }

  const statusIcon = (key: string) => {
    const s = fetchStatus[key]
    if (s === "loading") return <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
    if (s === "done") return <CheckCircle2 className="h-4 w-4 text-green-500" />
    if (s === "error") return <AlertCircle className="h-4 w-4 text-red-400" />
    return null
  }

  return (
    <div className="max-w-2xl mx-auto font-sans">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Integrations</h1>
        <p className="text-sm text-gray-500 mt-1">Connect your tools to pull real data into the Chaos Stream.</p>
      </div>

      {/* Token expired warning */}
      {tokenError && (
        <div className="mb-4 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
          <div>
            <p className="font-medium">Session expired</p>
            <p className="text-xs mt-0.5 text-red-700">Your Google token expired and could not be refreshed. Disconnect and reconnect to continue.</p>
          </div>
          <Button size="sm" variant="outline" className="ml-auto shrink-0" onClick={() => signIn("google")}>
            Reconnect
          </Button>
        </div>
      )}

      {/* Re-auth warning */}
      {session && !session.accessToken && !tokenError && (
        <div className="mb-4 flex items-start gap-3 bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-yellow-500" />
          <div>
            <p className="font-medium">Gmail & Calendar access not granted</p>
            <p className="text-xs mt-0.5 text-yellow-700">Your session doesn't have the required scopes. Disconnect and reconnect Google to grant Gmail + Calendar access.</p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* Google (Gmail + Calendar) */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-red-50 text-red-500 p-2 rounded-lg">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Google (Gmail + Calendar)</p>
                <p className="text-xs text-gray-500">Reads unread emails and today's meetings</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {statusIcon("gmail")}
              {statusIcon("calendar")}
              {session ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {session.user?.email}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => signOut()}>Disconnect</Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  className="bg-black text-white hover:bg-gray-800"
                  onClick={() => signIn("google")}
                >
                  Connect Google
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* GitHub */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-gray-100 text-gray-700 p-2 rounded-lg">
                <Github className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-gray-900">GitHub</p>
                <p className="text-xs text-gray-500">Pulls pushes, PRs, issues, CI/CD runs</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-1 justify-end">
              {statusIcon("github")}
              <input
                type="text"
                value={githubUsername}
                onChange={e => setGithubUsername(e.target.value)}
                placeholder="your-github-username"
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 w-44 outline-none focus:border-gray-400"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={saveGithub}
                disabled={!githubUsername}
              >
                {savedGithub ? "Update" : "Save"}
              </Button>
              {savedGithub && (
                <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Calendar status */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm opacity-80">
          <div className="flex items-center gap-3">
            <div className="bg-blue-50 text-blue-500 p-2 rounded-lg">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Google Calendar</p>
              <p className="text-xs text-gray-500">Included with Google connection above</p>
            </div>
            <div className="ml-auto">{statusIcon("calendar")}</div>
          </div>
        </div>
      </div>

      {/* Fetch button */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Pull Live Data into Chaos Stream</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {lastFetched ? `Last fetched at ${lastFetched}` : "Not fetched yet — click to load real events"}
            </p>
          </div>
          <Button
            onClick={fetchAllIntegrations}
            disabled={isLoadingIntegrations || (!session && !savedGithub)}
            className="bg-black text-white hover:bg-gray-800 gap-2"
          >
            {isLoadingIntegrations ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Fetching…</>
            ) : (
              <><Zap className="h-4 w-4" /> Fetch Now</>
            )}
          </Button>
        </div>

        {events.length > 0 && (
          <div className="mt-3 text-xs text-green-600 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {events.length} events loaded into Chaos Stream
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-4 text-center">
        Data is fetched on-demand and stored locally. Nothing is sent to any server except the integrations above.
      </p>
    </div>
  )
}
