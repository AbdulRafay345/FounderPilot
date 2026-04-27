import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import MainNavbar from "@/components/main-navbar"

export const metadata = {
  title: "Sign up | FounderPilot",
  description: "Create your FounderPilot account.",
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <MainNavbar />
      
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <div>
            <h2 className="mt-6 text-center text-3xl font-medium tracking-tight text-gray-900">
              Start taming your chaos
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Create a free account and get your first Founder Briefing
            </p>
          </div>
          <form className="mt-8 space-y-6" action="#" method="POST">
            <div className="space-y-4 rounded-md shadow-sm">
              <div>
                <Label htmlFor="company-name">Startup Name</Label>
                <Input
                  id="company-name"
                  name="companyName"
                  type="text"
                  required
                  className="mt-1 border-gray-300 focus:border-primary shadow-sm"
                  placeholder="Acme Corp"
                />
              </div>
              <div>
                <Label htmlFor="email-address">Work Email</Label>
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
                  autoComplete="new-password"
                  required
                  className="mt-1 border-gray-300 focus:border-primary shadow-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <Button type="button" className="w-full">
                Create Account
              </Button>
            </div>
          </form>

          <div className="text-center text-sm text-gray-600 mt-4">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
