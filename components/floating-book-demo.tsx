"use client"

import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import BookDemoModal from "@/components/book-demo-modal"
import { Calendar } from "lucide-react"

export default function FloatingBookDemo() {
  const pathname = usePathname()

  if (pathname === "/demo") {
    return null
  }

  return (
    <BookDemoModal>
      <Button
        className="fixed bottom-6 right-6 z-50 rounded-full h-10 px-4 bg-black hover:bg-gray-800 text-white shadow-md hover:shadow-lg transition-all duration-200 border-0 font-medium text-xs flex items-center gap-1.5 hover:scale-105"
        size="sm"
      >
        <Calendar className="w-3.5 h-3.5" />
        <span className="font-outfit">Book demo</span>
      </Button>
    </BookDemoModal>
  )
}
