import type { Metadata } from "next"
import MainNavbar from "@/components/main-navbar"
import { LoginForm } from "@/app/login/login-form"

export const metadata: Metadata = {
  title: "Login | FounderPilot",
  description: "Login to your FounderPilot account.",
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <MainNavbar />
      <LoginForm />
    </div>
  )
}

