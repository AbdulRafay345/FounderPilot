"use client"

import type React from "react"

import { useState, useEffect, useId } from "react"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import Script from "next/script"

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: {
        url: string
        parentElement: HTMLElement
        prefill?: Record<string, string>
        utm?: Record<string, string>
      }) => void
    }
  }
}

function CalendlyModalContent() {
  const widgetId = useId().replace(/:/g, "-")
  const calendlyUrl = "https://calendly.com/abdullah/30min?hide_event_type_details=1&hide_gdpr_banner=1"
  const [scriptReady, setScriptReady] = useState(false)

  useEffect(() => {
    const calendlyContainer = document.getElementById(widgetId)
    if (!calendlyContainer || typeof window === "undefined") return

    calendlyContainer.innerHTML = ""
    if (window.Calendly?.initInlineWidget) {
      try {
        window.Calendly.initInlineWidget({
          url: calendlyUrl,
          parentElement: calendlyContainer,
          prefill: {},
          utm: {},
        })
        return
      } catch (error) {
        console.error("Error initializing Calendly widget:", error)
      }
    }

    calendlyContainer.innerHTML = `
      <iframe
        src="${calendlyUrl}&embed_domain=${window.location.hostname}&embed_type=Inline"
        width="100%"
        height="580"
        frameBorder="0"
        title="Schedule a meeting">
      </iframe>
    `
  }, [scriptReady, widgetId])

  return (
    <div className="w-full h-[520px] bg-white rounded-[0.5rem] font-outfit">
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="afterInteractive" onLoad={() => setScriptReady(true)} />
      <div
        id={widgetId}
        className="w-full h-full rounded-lg overflow-hidden"
        style={{ minWidth: "320px", height: "520px" }}
      >
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto mb-4"></div>
            <p className="text-gray-600 font-outfit">Loading calendar...</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BookDemoModal({
  children,
}: {
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[400px] max-w-[85vw] max-h-[85vh] p-0 overflow-hidden border-0 shadow-2xl transition-all duration-300 ease-in-out mx-auto rounded-[0.5rem] bg-white fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <CalendlyModalContent />
      </DialogContent>
    </Dialog>
  )
}
