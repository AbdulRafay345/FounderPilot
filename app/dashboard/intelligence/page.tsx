"use client"

import { useState } from "react"
import { Search, Globe, TrendingUp, DollarSign, Loader2, ExternalLink, ArrowRight, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { SerpSearchResult } from "@/lib/serp"

export default function IntelligencePage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SerpSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const quickSearches = [
    { label: "LLM Pricing", query: "LLM API pricing comparison 2026 Gemini OpenAI Anthropic" },
    { label: "Model Updates", query: "latest Gemini 1.5 Flash vs Pro model capabilities" },
    { label: "SaaS Trends", query: "startup SaaS pricing trends 2026" },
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
      if (data.error) throw new Error(data.error)
      setResults(data.results || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Technical Intelligence</h1>
        <p className="text-gray-500">Monitor model releases, pricing changes, and competitive landscapes in real-time.</p>
      </div>

      {/* Search Section */}
      <Card className="border-gray-200 shadow-sm overflow-hidden">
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
            <span className="text-xs font-medium text-gray-400 mr-2 py-1.5 flex items-center">Quick Insights:</span>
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
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Results Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Globe className="h-4 w-4 text-gray-500" />
              Real-time Web Results
            </h2>
            {results.length > 0 && <span className="text-xs text-gray-400">{results.length} sources found</span>}
          </div>

          {loading && (
            <div className="p-20 text-center space-y-4">
              <Loader2 className="h-10 w-10 animate-spin mx-auto text-gray-200" />
              <p className="text-gray-400 text-sm">Scouring the web for the latest data...</p>
            </div>
          )}

          {!loading && results.length === 0 && !error && (
            <div className="p-20 text-center border-2 border-dashed border-gray-100 rounded-2xl">
              <Info className="h-8 w-8 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">No results yet. Try a quick insight search above.</p>
            </div>
          )}

          {error && (
            <div className="p-6 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}

          {!loading && results.map((result, i) => (
            <Card key={i} className="group border-gray-100 hover:border-gray-300 transition-all shadow-none">
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start gap-4">
                  <a 
                    href={result.link} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="font-medium text-gray-900 group-hover:text-black transition-colors flex items-center gap-1.5"
                  >
                    {result.title}
                    <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </div>
                <CardDescription className="text-xs text-green-700 font-mono truncate">
                  {result.source}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-sm text-gray-500 leading-relaxed">
                  {result.snippet}
                </p>
                {result.date && <span className="text-[10px] text-gray-400 mt-2 block uppercase tracking-wider">{result.date}</span>}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Intelligence Context Column */}
        <div className="space-y-6">
          <Card className="bg-black text-white border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-gray-400" />
                Impact Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-white/10 rounded-lg border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-3.5 w-3.5 text-green-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Inference Costs</span>
                </div>
                <p className="text-sm">Model price drops detected. Potential 30% reduction in monthly burn if switching to Gemini 1.5 Flash.</p>
              </div>
              <div className="p-3 bg-white/10 rounded-lg border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Zap className="h-3.5 w-3.5 text-yellow-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Competitive Alert</span>
                </div>
                <p className="text-sm">Competitor "Lindy" just released V3 with voice integration. Recommend accelerating Whisper feature deployment.</p>
              </div>
              <Button variant="outline" className="w-full bg-transparent border-white/20 hover:bg-white/10 text-white gap-2">
                Generate Full Report <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Active Monitoring</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded-md">
                <span className="text-gray-600">Gemini Pricing Changes</span>
                <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">Tracking</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded-md">
                <span className="text-gray-600">OpenAI API Reliability</span>
                <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">Tracking</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded-md">
                <span className="text-gray-600">Groq Llama 3 Latency</span>
                <span className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-medium">Paused</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
