import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import MainNavbar from "@/components/main-navbar"

export const metadata = {
  title: "Login | FounderPilot",
  description: "Login to your FounderPilot account.",
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <MainNavbar />
      
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <div>
            <h2 className="mt-6 text-center text-3xl font-medium tracking-tight text-gray-900">
              Welcome back
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Log in to see today's Founder Briefing
            </p>
            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-md text-sm text-blue-800 text-center">
              <strong>Demo Account:</strong> <br />
              Email: founder@demo.com <br />
              Password: demo
            </div>
          </div>
          <form className="mt-8 space-y-6" action="#" method="POST">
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
              <Button asChild className="w-full">
                <Link href="/dashboard">Sign in to Demo</Link>
              </Button>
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
    </div>
  )
}
