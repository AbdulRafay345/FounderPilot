"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { Loader2 } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { googleSessionMatchesFirebase } from "@/lib/integration-storage"

const MAX_WAIT_MS = 12_000

/**
 * Full-screen loader while NextAuth session is loading or we have a matching Google account
 * but the access token has not yet appeared in the client session (common right after Firebase re-login).
 */
export function GoogleLinkingLoader() {
  const { user, authLoading } = useAppStore()
  const { data: session, status } = useSession()
  const [timedOut, setTimedOut] = React.useState(false)

  const tokenError = (session as { error?: string } | null | undefined)?.error === "RefreshAccessTokenError"
  const googleOk = googleSessionMatchesFirebase(session, user?.email)

  const waitingForAccessToken =
    status === "authenticated" &&
    googleOk &&
    Boolean(session) &&
    !session?.accessToken &&
    !tokenError

  const show =
    Boolean(user?.email) &&
    !authLoading &&
    (status === "loading" || waitingForAccessToken) &&
    !timedOut

  // New Firebase session → allow the loader + wait timer again
  React.useEffect(() => {
    setTimedOut(false)
  }, [user?.uid])

  React.useEffect(() => {
    if (!show) return
    const id = window.setTimeout(() => setTimedOut(true), MAX_WAIT_MS)
    return () => window.clearTimeout(id)
  }, [show])

  if (!show) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white/85 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex max-w-sm flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white px-10 py-9 shadow-sm">
        <Loader2 className="h-10 w-10 animate-spin text-gray-900" aria-hidden />
        <div className="text-center">
          <p className="text-sm font-medium text-gray-900">Connecting Google…</p>
          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Restoring Gmail and Calendar for this founder account. If this stays stuck, open{" "}
            <span className="font-medium text-gray-700">Integrations</span> and use{" "}
            <span className="font-medium text-gray-700">Connect Google</span> (use the same email as your Firebase login).
          </p>
        </div>
      </div>
    </div>
  )
}
