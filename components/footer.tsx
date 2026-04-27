import Link from "next/link"
import { LayoutDashboard, Mail, Github, Twitter, Linkedin } from "lucide-react"

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-50 border-t border-gray-200 pt-16 pb-8">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-6 group transition-opacity hover:opacity-80">
              <div className="bg-black text-white p-1 rounded-md">
                <LayoutDashboard className="h-5 w-5" />
              </div>
              <span className="font-bold tracking-tight text-xl">
                FounderPilot
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              AI-native decision engine built for founders. Stop organizing chaos—start forcing action clarity with FounderPilot.
            </p>
          </div>

          {/* Product Column */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-6 uppercase text-xs tracking-widest">Product</h4>
            <ul className="space-y-4">
              <li>
                <Link href="/#features" className="text-sm text-gray-500 hover:text-black transition-colors">Features</Link>
              </li>
              <li>
                <Link href="/pricing" className="text-sm text-gray-500 hover:text-black transition-colors">Pricing</Link>
              </li>
              <li>
                <Link href="/faq" className="text-sm text-gray-500 hover:text-black transition-colors">FAQ</Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-sm text-gray-500 hover:text-black transition-colors">Dashboard</Link>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-6 uppercase text-xs tracking-widest">Resources</h4>
            <ul className="space-y-4">
              <li>
                <Link href="/contact" className="text-sm text-gray-500 hover:text-black transition-colors">Support</Link>
              </li>
              <li>
                <Link href="/docs/implementation/README.md" className="text-sm text-gray-500 hover:text-black transition-colors">Documentation</Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-gray-500 hover:text-black transition-colors">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms" className="text-sm text-gray-500 hover:text-black transition-colors">Terms of Service</Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-6 uppercase text-xs tracking-widest">Connect</h4>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">Contact Abdullah:</span>
              <a href="mailto:abdullah@example.com" className="text-gray-400 hover:text-black transition-colors" aria-label="Email">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-400">
            © {currentYear} Abdullah. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-gray-400">
            <span>Built for the Build with AI Hackathon 2026</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
