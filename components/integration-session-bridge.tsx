"use client"

import * as React from "react"
import { getSession, signOut } from "next-auth/react"
import { useAppStore } from "@/lib/store"

/**
 * Keeps NextAuth (Google / Gmail) aligned with the Firebase app user:
 * - Same Firebase user logs out and back in → Google session can stay (Gmail still works).
 * - Different Firebase user logs in while a Google session exists → clear Google if emails differ.
 * - Rare direct uid switch → clear Google session.
 */
export function IntegrationSessionBridge() {
  const { user, authLoading } = useAppStore()
  const prevUidRef = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (authLoading) return

    const currUid = user?.uid ?? null
    const currEmail = user?.email?.trim().toLowerCase() ?? null
    const prevUid = prevUidRef.current

    void (async () => {
      try {
        // Switched from one Firebase account to another without a full null gap (unusual)
        if (prevUid && currUid && prevUid !== currUid) {
          await signOut({ redirect: false })
        }

        // Signed in to Firebase: drop Google session if it belongs to someone else
        if (currUid && currEmail) {
          const s = await getSession()
          const googleEmail = s?.user?.email?.trim().toLowerCase()
          if (googleEmail && googleEmail !== currEmail) {
            await signOut({ redirect: false })
          }
        }
      } finally {
        // Broadcasts to SessionProvider so useSession() picks up JWT + accessToken after re-login
        try {
          await getSession()
        } catch {
          // ignore
        }
        prevUidRef.current = currUid
      }
    })()
  }, [authLoading, user?.uid, user?.email])

  return null
}
