"use client"

import * as React from "react"
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  Settings,
  Plug,
  CreditCard,
  Bot,
  Globe,
  ListTodo,
  CalendarDays,
  CircleDollarSign,
  Rocket
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"
import { AuthSessionProvider } from "@/components/session-provider"
import Link from "next/link"
import { useRouter } from "next/navigation"
import VoiceRecorder from "@/components/voice-recorder"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Chaos Stream",
      url: "/dashboard/stream",
      icon: Inbox,
    },
    {
      title: "AI Briefing",
      url: "/dashboard/briefing",
      icon: AlertCircle,
    },
    {
      title: "Tasks",
      url: "/dashboard/tasks",
      icon: ListTodo,
    },
    {
      title: "Calendar",
      url: "/dashboard/calendar",
      icon: CalendarDays,
    },
    {
      title: "AI Co-pilot Chat",
      url: "/dashboard/chat",
      icon: Bot,
    },
    {
      title: "Market Intelligence",
      url: "/dashboard/intelligence",
      icon: Globe,
    },
    {
      title: "Accelerator Copilot",
      url: "/dashboard/accelerator",
      icon: Rocket,
    },
  ],
  navSecondary: [
    {
      title: "Integrations",
      url: "/dashboard/integrations",
      icon: Plug,
    },
    {
      title: "Billing",
      url: "#",
      icon: CreditCard,
    },
    {
      title: "Finances",
      url: "/dashboard/finances",
      icon: CircleDollarSign,
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings,
    },
  ],
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthSessionProvider>
      <DashboardAuthGuard>
        <DashboardShell>{children}</DashboardShell>
      </DashboardAuthGuard>
    </AuthSessionProvider>
  )
}

/** Requires a Firebase-signed-in user; otherwise redirects to /login. */
function DashboardAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, authLoading } = useAppStore()

  React.useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace("/login")
    }
  }, [authLoading, user, router])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-600">
        Loading…
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-sm text-gray-600">
        Redirecting to sign in…
      </div>
    )
  }

  return <>{children}</>
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, signOut, firebaseConfigured } = useAppStore()

  async function handleSignOut() {
    try {
      await signOut()
    } finally {
      router.replace("/")
    }
  }

  return (
    <SidebarProvider>
      <Sidebar variant="inset" className="bg-white border-r border-gray-200">
        <SidebarHeader className="h-16 flex items-center justify-center px-4 border-b border-gray-200 bg-white">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-gray-900">
            <span className="bg-black text-white w-8 h-8 rounded flex items-center justify-center text-sm">F</span>
            FounderPilot
          </Link>
        </SidebarHeader>
        <SidebarContent className="bg-white">
          <SidebarGroup>
            <SidebarGroupLabel className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {data.navMain.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={item.isActive} className="text-gray-600 hover:bg-gray-100 hover:text-gray-900 data-[active=true]:bg-gray-100 data-[active=true]:text-gray-900 data-[active=true]:font-medium">
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                {data.navSecondary.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild size="sm" className="text-gray-500 hover:bg-gray-100 hover:text-gray-900">
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-gray-200 p-4 bg-white space-y-4">
          <div className="flex flex-col items-center">
            <VoiceRecorder />
            <span className="text-[10px] text-gray-400 mt-2 font-medium uppercase tracking-wider">Voice Capture</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>All systems operational</span>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-gray-200 px-4 bg-white">
          <SidebarTrigger className="-ml-1 text-gray-600" />
          <div className="w-full flex justify-between items-center px-2">
            <h1 className="text-sm font-medium text-gray-700">Overview</h1>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>
                {user?.email ??
                  (firebaseConfigured ? "Not signed in" : "Demo mode (no Firebase)")}
              </span>
              {user && (
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => void handleSignOut()}
                >
                  Sign out
                </Button>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
