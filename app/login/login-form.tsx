"use client"

import Link from "next/link"
import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppStore } from "@/lib/store"

export function LoginForm() {
  const router = useRouter()
  const { signIn, authLoading, firebaseConfigured, persistenceMode, user } = useAppStore()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (authLoading) return
    if (user) {
      router.replace("/dashboard")
    }
  }, [authLoading, user, router])

  // Use env-based config, not persistenceMode: "firebase" only applies *after* a successful Firestore sync while logged in.
  const canSignInWithFirebase = firebaseConfigured
  const showLocalFallbackBanner = !firebaseConfigured
  const showFirestoreDegraded =
    firebaseConfigured && !!user && persistenceMode === "local"

  if (!authLoading && user) {
    return (
      <div className="flex-1 flex items-center justify-center py-12 px-4 text-sm text-gray-600">
        Already signed in. Redirecting…
      </div>
    )
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await signIn(email, password)
      router.push("/dashboard")
    } catch (err: any) {
      setError(err?.message ?? "Login failed")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h2 className="mt-6 text-center text-3xl font-medium tracking-tight text-gray-900">Welcome back</h2>
          <p className="mt-2 text-center text-sm text-gray-600">Log in to see today's Founder Briefing</p>
          {showLocalFallbackBanner && (
            <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-700 text-center">
              Firebase isn’t configured. Add <code className="text-xs">NEXT_PUBLIC_FIREBASE_*</code> to{" "}
              <code className="text-xs">.env.local</code> (see <code className="text-xs">.env.example</code>), restart{" "}
              <code className="text-xs">npm run dev</code>. The dashboard requires signing in with Firebase.
            </div>
          )}
          {showFirestoreDegraded && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-md text-sm text-amber-900 text-center">
              Signed in, but cloud sync failed—using local backup. Check Firestore rules and your network.
            </div>
          )}
        </div>

        <form className="mt-8 space-y-6" onSubmit={onSubmit}>
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <Label htmlFor="email-address">Email address</Label>
              <Input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="mt-1 border-gray-300 focus:border-primary shadow-sm"
                placeholder="founder@startup.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-1 border-gray-300 focus:border-primary shadow-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-primary hover:underline">
                Forgot your password?
              </a>
            </div>
          </div>

          <div>
            <Button className="w-full" type="submit" disabled={authLoading || isSubmitting || !canSignInWithFirebase}>
              {authLoading ? "Starting..." : isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
            {error && (
              <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-md p-3">{error}</div>
            )}
          </div>
        </form>

        <div className="text-center text-sm text-gray-600 mt-4">
          Don't have an account?{" "}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  )
}

