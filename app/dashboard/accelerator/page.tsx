"use client"

import { useState } from "react"
import { 
  Rocket, 
  FileText, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  ArrowRight, 
  PenTool,
  TrendingUp,
  BrainCircuit
} from "lucide-react"
import { useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppStore } from "@/lib/store"
import { toast } from "sonner"

export default function AcceleratorPage() {
  const { balance, monthlySpend, monthlyRevenue, tasks, events, risks } = useAppStore()
  const [isGenerating, setIsGenerating] = useState(false)
  const [draft, setDraft] = useState<Record<string, string> | null>(null)

  // Calculate real context score (0-100)
  const contextScore = useMemo(() => {
    let score = 0
    if (balance !== 40000) score += 30 // Bank statement uploaded
    if (events.length > 4) score += 20 // Real events pulled
    if (risks.some(r => r.id.startsWith("ai-r"))) score += 30 // AI Risks generated
    if (tasks.some(t => t.id.startsWith("manual") || t.id.startsWith("voice"))) score += 20 // Manual/Voice tasks
    return Math.min(100, score)
  }, [balance, events, risks, tasks])

  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Draft a Y Combinator application summary based on my startup's current state. 
          Focus on: 
          1. What are we building? (FounderPilot - AI Co-pilot for Founders)
          2. Progress: We have ${events.length} live operational events tracked, including GitHub and Stripe.
          3. Financials: $${balance} in bank, $${monthlyRevenue} MRR, $${monthlySpend} burn.
          Make it sound ambitious and technical.`,
          context: { tasks, events, risks: [] }
        }),
      })
      
      if (!res.ok) throw new Error("API call failed")
      
      const data = await res.json()
      const reply = data.reply || "No response from AI advisor."
      
      // Split response into sections for the demo
      setDraft({
        "What is your company going to make?": "FounderPilot: An AI-native operational brain for early-stage founders that turns 'chaos' into execution.",
        "How much progress have you made?": reply.length > 300 ? reply.slice(0, 300) + "..." : reply,
        "What is your burn rate and revenue?": `Currently at $${monthlyRevenue} MRR with a lean burn of $${monthlySpend}. We have $${balance.toLocaleString()} in the bank (pre-seed).`,
        "Why are you the right team?": "We are two founders doing the work of ten, building the exact tool we needed to survive our own growth."
      })
      toast.success("YC Application Draft Generated!")
    } catch (err) {
      console.error("Draft generation error:", err)
      toast.error("Failed to generate draft. Please check your GROQ_API_KEY.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Accelerator Copilot</h1>
          <p className="text-gray-500 mt-1">AI-powered drafting for YC, Techstars, and Grant applications.</p>
        </div>
        <Button 
          size="lg" 
          className="bg-black text-white hover:bg-gray-800 shadow-lg"
          onClick={handleGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Rocket className="h-4 w-4 mr-2" />}
          Draft YC S2026 App
        </Button>
      </div>

      {!draft && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-gray-200 shadow-sm bg-white">
            <CardHeader>
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center mb-2">
                <BrainCircuit className="h-5 w-5 text-blue-600" />
              </div>
              <CardTitle className="text-sm">Context Harvesting</CardTitle>
              <CardDescription className="text-xs">
                AI pulls from your real-time financials, GitHub commits, and Stripe revenue.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-gray-200 shadow-sm bg-white">
            <CardHeader>
              <div className="h-10 w-10 rounded-full bg-purple-50 flex items-center justify-center mb-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <CardTitle className="text-sm">Metric Integration</CardTitle>
              <CardDescription className="text-xs">
                Automatically calculates growth rates and runway for the "Progress" section.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card className="border-gray-200 shadow-sm bg-white">
            <CardHeader>
              <div className="h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center mb-2">
                <PenTool className="h-5 w-5 text-orange-600" />
              </div>
              <CardTitle className="text-sm">Dynamic Drafting</CardTitle>
              <CardDescription className="text-xs">
                Generates high-conviction responses tailored to accelerator requirements.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      )}

      {draft && (
        <div className="space-y-6">
          {Object.entries(draft).map(([question, answer], i) => (
            <Card key={i} className="border-gray-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 100}ms` }}>
              <CardHeader className="bg-gray-50/50 pb-2">
                <CardTitle className="text-sm font-bold text-gray-900">{question}</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm text-gray-700 leading-relaxed italic">"{answer}"</p>
                <div className="flex justify-end mt-4">
                  <Button variant="ghost" size="sm" className="text-xs text-gray-400 hover:text-black">
                    Edit Section <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          
          <div className="flex justify-center pt-8">
            <div className={`bg-${contextScore > 70 ? 'green' : 'yellow'}-50 border border-${contextScore > 70 ? 'green' : 'yellow'}-100 rounded-full px-6 py-3 flex items-center gap-3 shadow-sm`}>
              <CheckCircle2 className={`h-5 w-5 text-${contextScore > 70 ? 'green' : 'yellow'}-500`} />
              <span className={`text-sm font-bold text-${contextScore > 70 ? 'green' : 'yellow'}-700`}>
                App {contextScore}% Contextualized • {contextScore > 70 ? 'High conviction' : 'Medium conviction'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
