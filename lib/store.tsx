"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { AlertCircle, CheckCircle2, Clock, Mail, Github, CreditCard } from "lucide-react"
import type { User } from "firebase/auth"
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "firebase/auth"
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"
import { getFirebase, isFirebaseConfigured } from "@/lib/firebase"

// Types
export type Task = {
  id: string
  title: string
  description: string
  draft?: string
  status: "pending" | "completed"
  type: "email" | "rollback" | "pause" | "followup"
  emailMeta?: {
    messageId?: string
    threadId?: string
    gmailMessageId?: string
    toEmail?: string
    subject?: string
  }
}

export type Event = {
  id: string
  source: string
  icon: string
  title: string
  time: string
  description: string
  type: "alert" | "warning" | "error" | "success"
  meta?: {
    messageId?: string
    threadId?: string
    gmailMessageId?: string
    fromEmail?: string
    fromName?: string
    subject?: string
    replyTo?: string
    snippet?: string
    sentAt?: string
  }
}

export type Risk = {
  id: string
  level: "critical" | "warning" | "ok"
  title: string
  description: string
  resolved: boolean
}

export type MarketSignal = {
  id: string
  type: "threat" | "opportunity" | "news"
  title: string
  description: string
  source: string
  date: string
}

type PersistedState = {
  tasks: Task[]
  events: Event[]
  risks: Risk[]
  balance: number
  monthlySpend: number
  monthlyRevenue: number
  marketSignals: MarketSignal[]
}

function freshPersistedStateForNewAccount(): PersistedState {
  return {
    tasks: initialTasks,
    events: initialEvents,
    risks: initialRisks,
    balance: 40000,
    monthlySpend: 1200,
    monthlyRevenue: 250,
    marketSignals: initialSignals,
  }
}

/** Merge Firestore doc (may include updatedAt, partial fields) into a safe PersistedState. */
function sanitizeFirestoreUserState(raw: unknown): PersistedState {
  const fallback = freshPersistedStateForNewAccount()
  if (!raw || typeof raw !== "object") return fallback
  const o = raw as Record<string, unknown>
  return {
    tasks: Array.isArray(o.tasks) ? (o.tasks as Task[]) : fallback.tasks,
    events: Array.isArray(o.events) ? (o.events as Event[]) : fallback.events,
    risks: Array.isArray(o.risks) ? (o.risks as Risk[]) : fallback.risks,
    balance: typeof o.balance === "number" && !Number.isNaN(o.balance) ? o.balance : fallback.balance,
    monthlySpend:
      typeof o.monthlySpend === "number" && !Number.isNaN(o.monthlySpend) ? o.monthlySpend : fallback.monthlySpend,
    monthlyRevenue:
      typeof o.monthlyRevenue === "number" && !Number.isNaN(o.monthlyRevenue)
        ? o.monthlyRevenue
        : fallback.monthlyRevenue,
    marketSignals: Array.isArray(o.marketSignals)
      ? (o.marketSignals as MarketSignal[])
      : fallback.marketSignals,
  }
}

interface AppState {
  tasks: Task[]
  events: Event[]
  risks: Risk[]
  isLoadingIntegrations: boolean
  /** True when NEXT_PUBLIC_FIREBASE_* env vars are set (client can use Firebase Auth / attempt Firestore). */
  firebaseConfigured: boolean
  user: { uid: string; email?: string | null } | null
  authLoading: boolean
  persistenceMode: "firebase" | "local"
  /** Set when Firestore read/write fails (often missing rules or wrong project). Cleared on success. */
  persistenceError: string | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  completeTask: (id: string) => void
  resolveRisk: (id: string) => void
  resetState: () => void
  setTasks: (tasks: Task[]) => void
  setEvents: (events: Event[]) => void
  addEvent: (event: Event) => void
  addTask: (task: Omit<Task, "status">) => void
  setRisks: (risks: Risk[]) => void
  refreshRisks: () => Promise<void>
  setIsLoadingIntegrations: (v: boolean) => void
  balance: number
  monthlySpend: number
  monthlyRevenue: number
  marketSignals: MarketSignal[]
  setBalance: (v: number) => void
  setMonthlySpend: (v: number) => void
  setMonthlyRevenue: (v: number) => void
  addMarketSignal: (signal: MarketSignal) => void
}

const initialTasks: Task[] = [
  {
    id: "t1",
    title: "Reply to Sarah (Sequoia)",
    description: "She requested retention metrics 2 hours ago. This is a hot lead for the Seed round.",
    draft: "Hi Sarah, attached are the retention metrics. Our M3 retention improved to 84%...",
    status: "pending",
    type: "email"
  },
  {
    id: "t2",
    title: "Fix Main Branch Deployment",
    description: "Customers cannot sign up. The Auth component failed during the last commit.",
    status: "pending",
    type: "rollback"
  },
  {
    id: "t3",
    title: "Follow up lead (Jason)",
    description: "Lead from ACME Corp has been cold for 3 days after viewing pricing page.",
    draft: "Hey Jason, noticing you checked out the pro plan. Any questions I can answer?",
    status: "pending",
    type: "followup"
  },
  {
    id: "t4",
    title: "Send onboarding email",
    description: "Customer 'TechGrowth' signed up but hasn't connected any integrations in 24 hours.",
    status: "pending",
    type: "email"
  },
  {
    id: "t5",
    title: "Review Cloud Costs",
    description: "AWS spending anomaly detected. Recommend pausing the heavy data-processing cron job.",
    status: "pending",
    type: "pause"
  }
]

const initialEvents: Event[] = [
  {
    id: "e1",
    source: "stripe",
    icon: "CreditCard",
    title: "Stripe Alert",
    time: "10m ago",
    description: "AWS Cloud bill spike detected: $450 projected over budget this month.",
    type: "alert"
  },
  {
    id: "e2",
    source: "gmail",
    icon: "Mail",
    title: "Gmail (Investor)",
    time: "2h ago",
    description: "Sarah from Sequoia asked for the latest retention metrics. No reply sent yet.",
    type: "warning"
  },
  {
    id: "e3",
    source: "github",
    icon: "Github",
    title: "GitHub Actions",
    time: "3h ago",
    description: "Production deployment failed on main branch. Error in Auth component.",
    type: "error"
  },
  {
    id: "e4",
    source: "zendesk",
    icon: "CheckCircle2",
    title: "Zendesk",
    time: "5h ago",
    description: "3 customer support tickets resolved by team.",
    type: "success"
  }
]

const initialRisks: Risk[] = [
  { id: "r1", level: "critical", title: "Deployment Broken", description: "Affects new signups", resolved: false },
  { id: "r2", level: "warning", title: "Investor Overdue", description: "Sequoia follow-up", resolved: false },
  { id: "r3", level: "ok", title: "Customer Health", description: "No silent drop-offs", resolved: false }
]

const initialSignals: MarketSignal[] = [
  {
    id: "s1",
    type: "threat",
    title: "Competitor 'Lindy' Price Cut",
    description: "Lindy announced a new 'Founder Plan' at $19/mo, significantly undercutting our current projection.",
    source: "Competitor Blog",
    date: "2h ago"
  },
  {
    id: "s2",
    type: "opportunity",
    title: "New Groq Whisper API",
    description: "Groq released Whisper-large-v3. We can now offer real-time voice capture with <200ms latency.",
    source: "Groq Release Notes",
    date: "5h ago"
  }
]

const AppContext = createContext<AppState | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [risks, setRisks] = useState<Risk[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isLoadingIntegrations, setIsLoadingIntegrations] = useState(false)
  const [balance, setBalance] = useState(40000)
  const [monthlySpend, setMonthlySpend] = useState(1200)
  const [monthlyRevenue, setMonthlyRevenue] = useState(0)
  const [marketSignals, setMarketSignals] = useState<MarketSignal[]>([])
  const [user, setUser] = useState<AppState["user"]>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [persistenceMode, setPersistenceMode] = useState<AppState["persistenceMode"]>("local")
  const [persistenceError, setPersistenceError] = useState<string | null>(null)

  const getLocalState = (): PersistedState => {
    const storedTasks = localStorage.getItem("fa_tasks")
    const storedEvents = localStorage.getItem("fa_events")
    const storedRisks = localStorage.getItem("fa_risks")

    const storedBalance = localStorage.getItem("fa_balance")
    const storedSpend = localStorage.getItem("fa_spend")
    const storedRevenue = localStorage.getItem("fa_revenue")
    const storedSignals = localStorage.getItem("fa_signals")

    const hasCore = storedTasks && storedEvents && storedRisks
    if (!hasCore) {
      return {
        tasks: initialTasks,
        events: initialEvents,
        risks: initialRisks,
        balance: 40000,
        monthlySpend: 1200,
        monthlyRevenue: 250,
        marketSignals: initialSignals,
      }
    }

    return {
      tasks: JSON.parse(storedTasks!),
      events: JSON.parse(storedEvents!),
      risks: JSON.parse(storedRisks!),
      balance: storedBalance ? Number(storedBalance) : 40000,
      monthlySpend: storedSpend ? Number(storedSpend) : 1200,
      monthlyRevenue: storedRevenue ? Number(storedRevenue) : 250,
      marketSignals: storedSignals ? JSON.parse(storedSignals) : initialSignals,
    }
  }

  const applyState = (s: PersistedState) => {
    setTasks(s.tasks)
    setEvents(s.events)
    setRisks(s.risks)
    setBalance(s.balance)
    setMonthlySpend(s.monthlySpend)
    setMonthlyRevenue(s.monthlyRevenue)
    setMarketSignals(s.marketSignals)
  }

  // Load from localStorage immediately (fast boot)
  useEffect(() => {
    applyState(getLocalState())
    setIsLoaded(true)
  }, [])

  // Always keep localStorage as a durable fallback
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("fa_tasks", JSON.stringify(tasks))
      localStorage.setItem("fa_events", JSON.stringify(events))
      localStorage.setItem("fa_risks", JSON.stringify(risks))
      localStorage.setItem("fa_balance", balance.toString())
      localStorage.setItem("fa_spend", monthlySpend.toString())
      localStorage.setItem("fa_revenue", monthlyRevenue.toString())
      localStorage.setItem("fa_signals", JSON.stringify(marketSignals))
    }
  }, [tasks, events, risks, balance, monthlySpend, monthlyRevenue, marketSignals, isLoaded])

  // Firebase Auth + Firestore (primary). Falls back to localStorage on any failure.
  useEffect(() => {
    if (!isLoaded) return
    if (!isFirebaseConfigured()) {
      setPersistenceMode("local")
      setPersistenceError(null)
      setAuthLoading(false)
      return
    }

    let unsub: (() => void) | undefined
    try {
      const { auth, db } = getFirebase()
      unsub = onAuthStateChanged(auth, async (fbUser: User | null) => {
        setAuthLoading(true)
        setPersistenceError(null)
        setUser(fbUser ? { uid: fbUser.uid, email: fbUser.email } : null)

        if (!fbUser) {
          setPersistenceMode("local")
          setAuthLoading(false)
          return
        }

        try {
          const stateRef = doc(db, "users", fbUser.uid, "state", "main")
          const snap = await getDoc(stateRef)
          if (snap.exists()) {
            applyState(sanitizeFirestoreUserState(snap.data()))
          } else {
            // New Firebase account: seed cloud with a fresh template (do not copy another user's localStorage).
            const seed = freshPersistedStateForNewAccount()
            applyState(seed)
            await setDoc(stateRef, { ...seed, updatedAt: serverTimestamp() }, { merge: true })
          }
          setPersistenceMode("firebase")
          setPersistenceError(null)
        } catch (err) {
          console.error("[FounderPilot] Firestore user state failed:", err)
          setPersistenceMode("local")
          setPersistenceError(
            err instanceof Error
              ? err.message
              : "Firestore sync failed. Enable Firestore, deploy rules (see firestore.rules), and ensure the user is allowed to read/write users/{theirUid}/state/main.",
          )
        } finally {
          setAuthLoading(false)
        }
      })
    } catch (err) {
      console.error("[FounderPilot] Firebase init failed:", err)
      setPersistenceMode("local")
      setPersistenceError(err instanceof Error ? err.message : "Firebase initialization failed.")
      setAuthLoading(false)
    }

    return () => {
      if (unsub) unsub()
    }
  }, [isLoaded])

  // Debounced Firestore writes (keeps app responsive, avoids write spam)
  useEffect(() => {
    if (!isLoaded) return
    if (persistenceMode !== "firebase") return
    if (!user) return

    const timer = window.setTimeout(async () => {
      try {
        const { db } = getFirebase()
        const stateRef = doc(db, "users", user.uid, "state", "main")
        const next: PersistedState = { tasks, events, risks, balance, monthlySpend, monthlyRevenue, marketSignals }
        await setDoc(stateRef, { ...next, updatedAt: serverTimestamp() }, { merge: true })
        setPersistenceError(null)
      } catch (err) {
        console.error("[FounderPilot] Firestore write failed:", err)
        setPersistenceMode("local")
        setPersistenceError(
          err instanceof Error ? err.message : "Could not save to Firestore. Check security rules and network.",
        )
      }
    }, 600)

    return () => window.clearTimeout(timer)
  }, [tasks, events, risks, balance, monthlySpend, monthlyRevenue, marketSignals, isLoaded, persistenceMode, user])

  const signInFn: AppState["signIn"] = async (email, password) => {
    const { auth } = getFirebase()
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUpFn: AppState["signUp"] = async (email, password) => {
    const { auth } = getFirebase()
    await createUserWithEmailAndPassword(auth, email, password)
  }

  const signOutFn: AppState["signOut"] = async () => {
    const { auth } = getFirebase()
    await firebaseSignOut(auth)
  }

  const completeTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: "completed" } : t)))
    // Auto-resolve any risk whose id matches the task pattern (ai-t1 → ai-r1, t1 → r1)
    const riskId = id.replace("t", "r")
    setRisks((prev) => prev.map((r) => (r.id === riskId ? { ...r, resolved: true } : r)))
  }

  const resolveRisk = (id: string) => {
    setRisks((prev) => prev.map((r) => (r.id === id ? { ...r, resolved: true } : r)))
  }

  const addEvent = (event: Event) => {
    setEvents((prev) => {
      // avoid duplicates
      if (prev.find(e => e.id === event.id)) return prev
      return [event, ...prev]
    })
  }

  const addTask = (task: Omit<Task, "status">) => {
    setTasks((prev) => [{ ...task, status: "pending" }, ...prev])
  }

  const refreshRisks = async () => {
    try {
      const res = await fetch("/api/ai/risks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ events }),
      })
      const data = await res.json()
      if (data.risks) {
        setRisks(data.risks.map((r: any) => ({ ...r, resolved: false })))
      }
    } catch (err) {
      console.error("Failed to refresh risks:", err)
    }
  }

  const addMarketSignal = (signal: MarketSignal) => {
    setMarketSignals((prev) => [signal, ...prev])
  }

  const resetState = () => {
    setTasks(initialTasks)
    setEvents(initialEvents)
    setRisks(initialRisks)
    localStorage.removeItem("fa_tasks")
    localStorage.removeItem("fa_events")
    localStorage.removeItem("fa_risks")
  }

  if (!isLoaded) return null

  const firebaseConfigured = isFirebaseConfigured()

  return (
    <AppContext.Provider value={{
      tasks, events, risks, isLoadingIntegrations,
      firebaseConfigured,
      user, authLoading, persistenceMode, persistenceError,
      signIn: signInFn, signUp: signUpFn, signOut: signOutFn,
      completeTask, resolveRisk, resetState,
      addEvent, setEvents, setTasks, addTask, refreshRisks, setRisks, setIsLoadingIntegrations,
      balance, monthlySpend, monthlyRevenue, setBalance, setMonthlySpend, setMonthlyRevenue,
      marketSignals, addMarketSignal
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppStore() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useAppStore must be used within an AppProvider")
  }
  return context
}
