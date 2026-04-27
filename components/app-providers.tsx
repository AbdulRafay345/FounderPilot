"use client"

import { AppProvider } from "@/lib/store"
import { AuthSessionProvider } from "@/components/session-provider"
import { IntegrationSessionBridge } from "@/components/integration-session-bridge"

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <AuthSessionProvider>
        <IntegrationSessionBridge />
        {children}
      </AuthSessionProvider>
    </AppProvider>
  )
}
