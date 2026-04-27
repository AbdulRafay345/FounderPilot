import type { Metadata } from "next"
import MainNavbar from "@/components/main-navbar"
import { SignupForm } from "@/app/signup/signup-form"

export const metadata: Metadata = {
  title: "Sign up | FounderPilot",
  description: "Create your FounderPilot account.",
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <MainNavbar />
      <SignupForm />
    </div>
  )
}

