"use client"

import { useState } from "react"
import { 
  Search, 
  Globe, 
  TrendingUp, 
  Loader2, 
  ExternalLink, 
  ArrowRight, 
  ShieldAlert, 
  Target,
  Sparkles
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAppStore } from "@/lib/store"
import type { SerpSearchResult } from "@/lib/serp"
import { toast } from "sonner"

export default function IntelligencePage() {
  const { marketSignals, addMarketSignal } = useAppStore()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SerpSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [analysing, setAnalysing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysisSummary, setAnalysisSummary] = useState<string | null>(null)

  const quickSearches = [
    { label: "LLM Pricing", query: "LLM API pricing comparison 2026 Gemini OpenAI Anthropic" },
    { label: "Model Updates", query: "latest Gemini 1.5 Flash vs Pro model capabilities" },
    { label: "Competitors", query: "AI startup productivity tools competitors" }
  ]

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery) return
    setLoading(true)
    setError(null)
    setQuery(searchQuery)

    try {
      const res = await fetch(`/api/serp?q=${encodeURIComponent(searchQuery)}`)
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error || "Failed to fetch search data")
      const nextResults = Array.isArray(data.results) ? data.results : []
      setResults(nextResults)
      setAnalysisSummary(null)
      if (nextResults.length === 0) {
        setError("No results found for this query. Try a more specific search phrase.")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data")
      setResults([])
      setAnalysisSummary(null)
    } finally {
      setLoading(false)
    }
  }

  const analyseResults = async () => {
    if (results.length === 0) return
    setAnalysing(true)
    setError(null)
    try {
      // Send top results to AI for strategic analysis.
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Analyse these search results for competitive threats or opportunities. Provide a concise signal. 
          Results: ${JSON.stringify(results.slice(0, 5))}`,
          context: { tasks: [], events: [], risks: [] }
        }),
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        throw new Error(data.error || "Analysis endpoint failed")
      }

      const reply = typeof data.reply === "string" ? data.reply.trim() : ""
      if (!reply) {
        throw new Error("AI returned an empty analysis")
      }

      const lowered = reply.toLowerCase()
      const signalType = lowered.includes("threat")
        ? "threat"
        : lowered.includes("opportunity")
          ? "opportunity"
          : "news"

      addMarketSignal({
        id: `s-${Date.now()}`,
        type: signalType,
        title: "AI Analysis: Market Shift",
        description: reply.length > 150 ? `${reply.slice(0, 150)}...` : reply,
        source: "FounderPilot AI",
        date: "Just now"
      })
      setAnalysisSummary(reply)
      toast.success("Intelligence signal added to your Radar")
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI analysis failed"
      setError(message)
      toast.error(message)
    } finally {
      setAnalysing(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Market Intelligence</h1>
          <p className="text-gray-500">Monitor model releases, pricing changes, and competitive landscapes.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="bg-white">
            <Target className="h-4 w-4 mr-2" /> Track Competitor
          </Button>
          <Button size="sm" className="bg-black text-white hover:bg-gray-800" onClick={analyseResults} disabled={analysing || results.length === 0}>
            {analysing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
            Analyse with Groq
          </Button>
        </div>
      </div>

      <Tabs defaultValue="search" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
          <TabsTrigger value="search">Global Search</TabsTrigger>
          <TabsTrigger value="signals">Market Signals</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-6">
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search for pricing, models, or competitors..."
                    className="pl-10 h-11"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <Button 
                  size="lg" 
                  className="h-11 px-8 bg-black hover:bg-gray-800"
                  onClick={() => handleSearch()}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-xs font-medium text-gray-400 mr-2 py-1.5 flex items-center">Insights:</span>
                {quickSearches.map((qs) => (
                  <button
                    key={qs.label}
                    onClick={() => handleSearch(qs.query)}
                    className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full text-gray-600 transition-colors"
                  >
                    {qs.label}
                  </button>
                ))}
              </div>

              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {loading ? (
                <div className="p-20 text-center space-y-4">
                  <Loader2 className="h-10 w-10 animate-spin mx-auto text-gray-200" />
                  <p className="text-gray-400 text-sm">Scouring the web for live data...</p>
                </div>
              ) : results.length > 0 ? (
                results.map((result, i) => (
                  <Card key={i} className="group border-gray-100 hover:border-gray-300 transition-all shadow-none">
                    <CardHeader className="p-4 pb-2">
                      <a href={result.link} target="_blank" className="font-medium text-gray-900 flex items-center gap-1.5">
                        {result.title} <ExternalLink className="h-3 w-3" />
                      </a>
                      <CardDescription className="text-xs text-green-700 font-mono truncate">{result.source}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-gray-500 leading-relaxed">{result.snippet}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="p-20 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                  <Globe className="h-8 w-8 text-gray-100 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm italic">Perform a search to see real-time data.</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <Card className="bg-black text-white border-none">
                <CardHeader>
                  <CardTitle className="text-lg">AI Impact Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <p className="text-gray-400">Based on your recent search for <strong>{query || "AI Tech"}</strong>, FounderPilot detects:</p>
                  <ul className="space-y-3">
                    <li className="flex gap-2">
                      <TrendingUp className="h-4 w-4 text-green-400 shrink-0 mt-1" />
                      <span>Switching to Flash-v3 could reduce inference latency by 45%.</span>
                    </li>
                    <li className="flex gap-2">
                      <ShieldAlert className="h-4 w-4 text-red-400 shrink-0 mt-1" />
                      <span>New competitor entering the 'Founder stack' space with $2M funding.</span>
                    </li>
                  </ul>
                  {analysisSummary && (
                    <div className="rounded-lg border border-white/20 bg-white/5 p-3 text-xs text-gray-200 leading-relaxed">
                      {analysisSummary}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="signals" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {marketSignals.map((signal) => (
              <Card key={signal.id} className={`border-none shadow-sm ${
                signal.type === 'threat' ? 'bg-red-50' : 
                signal.type === 'opportunity' ? 'bg-green-50' : 'bg-blue-50'
              }`}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                      signal.type === 'threat' ? 'bg-red-200 text-red-800' : 
                      signal.type === 'opportunity' ? 'bg-green-200 text-green-800' : 'bg-blue-200 text-blue-800'
                    }`}>
                      {signal.type}
                    </span>
                    <span className="text-[10px] text-gray-400">{signal.date}</span>
                  </div>
                  <CardTitle className="text-sm font-bold text-gray-900">{signal.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-gray-600 leading-relaxed">{signal.description}</p>
                  <div className="mt-4 pt-4 border-t border-gray-200/30 flex justify-between items-center">
                    <span className="text-[10px] font-medium text-gray-400">{signal.source}</span>
                    <Button variant="ghost" size="sm" className="h-7 text-[10px] font-bold px-2">
                      Details <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
