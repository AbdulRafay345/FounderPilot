"use client"

import * as React from "react"
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  LayoutDashboard,
  Settings,
  Users,
  CreditCard,
  MessageSquare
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
import { AppProvider } from "@/lib/store"
import Link from "next/link"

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
      title: "Auto Follow-ups",
      url: "/dashboard/briefing",
      icon: MessageSquare,
    },
  ],
  navSecondary: [
    {
      title: "Integrations",
      url: "#",
      icon: Users,
    },
    {
      title: "Billing",
      url: "#",
      icon: CreditCard,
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
    <AppProvider>
      <SidebarProvider>
      <Sidebar variant="inset">
        <SidebarHeader className="h-16 flex items-center justify-center px-4 border-b">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="bg-primary text-white w-8 h-8 rounded flex items-center justify-center">F</span>
            FounderPilot
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {data.navMain.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={item.isActive}>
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
                    <SidebarMenuButton asChild size="sm">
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
        <SidebarFooter className="border-t p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>All systems operational</span>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <div className="w-full flex justify-between items-center px-2">
            <h1 className="text-sm font-medium">Overview</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>founder@demo.com</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto bg-gray-50/50 p-4 md:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
    </AppProvider>
  )
}
