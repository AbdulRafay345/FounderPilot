"use client"

import { useState } from "react"
import { 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertTriangle, 
  ArrowRight, 
  PieChart, 
  Activity,
  Zap,
  Info
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useAppStore } from "@/lib/store"

export default function FinancesPage() {
  const { balance, monthlySpend, monthlyRevenue, setMonthlySpend } = useAppStore()
  
  const netBurn = monthlySpend - monthlyRevenue
  const runwayMonths = netBurn > 0 ? Math.floor(balance / netBurn) : Infinity
  const runwayDays = netBurn > 0 ? Math.floor((balance / netBurn) * 30.44) : Infinity

  const categories = [
    { name: "AI APIs (Groq/OpenAI)", amount: 850, percentage: 70, color: "bg-black" },
    { name: "Cloud (Vercel/AWS)", amount: 200, percentage: 17, color: "bg-gray-600" },
    { name: "SaaS Subscriptions", amount: 150, percentage: 13, color: "bg-gray-300" },
  ]

  const alerts = [
    {
      title: "API Spend Spike",
      description: "Groq inference costs rose 40% this week. A runaway loop in your agent logic was detected and paused by FounderPilot.",
      type: "critical",
      icon: AlertTriangle
    },
    {
      title: "Pricing Optimization",
      description: "Switching your embedding model to Gemini 1.5 Flash could save you $320/month based on current volume.",
      type: "recommendation",
      icon: Zap
    }
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Runway & Spend</h1>
          <p className="text-gray-500 mt-1">AI-driven financial intelligence for your pre-seed round.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="bg-white">
            <CreditCard className="h-4 w-4 mr-2" /> Connect Stripe
          </Button>
          <Button size="sm" className="bg-black text-white hover:bg-gray-800">
            Export Report
          </Button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider">Total Balance</CardDescription>
            <CardTitle className="text-3xl font-bold">${balance.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-xs text-gray-500 gap-1">
              <span className="text-red-500 font-medium flex items-center"><TrendingDown className="h-3 w-3 mr-1" /> $1.2k</span>
              <span>vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider">Net Monthly Burn</CardDescription>
            <CardTitle className="text-3xl font-bold text-red-600">-${netBurn.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-xs text-gray-500 gap-1">
              <span className="text-gray-400">Revenue: +${monthlyRevenue}/mo</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-black bg-black text-white shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Activity className="h-20 w-20" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-gray-400">Survival Runway</CardDescription>
            <CardTitle className="text-3xl font-bold">{runwayMonths} Months</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] uppercase tracking-tighter font-bold">
                <span>0 Days</span>
                <span>{runwayDays} Days Left</span>
              </div>
              <Progress value={75} className="h-1.5 bg-white/20" />
              <p className="text-[10px] text-gray-400 text-right italic">Estimated Exhaustion: Nov 2026</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cost Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="h-5 w-5 text-gray-500" />
                Spend Breakdown
              </CardTitle>
              <CardDescription>Where your pre-seed capital is going every month.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {categories.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700">{cat.name}</span>
                      <span className="font-bold">${cat.amount}</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${cat.color} rounded-full transition-all duration-1000`} 
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-gray-100">
                <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-4">
                  <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">
                    <Info className="h-5 w-5 text-gray-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">Historical Trend</h4>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Your AI API costs have scaled linearly with user growth. However, your Vercel costs spiked 12% last week despite stable traffic. Recommend investigating edge function execution counts.
                    </p>
                    <Button variant="link" className="p-0 h-auto text-xs font-bold mt-2 text-black">
                      Deep Dive into Vercel Logs →
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Alerts Column */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Zap className="h-5 w-5 text-gray-500" />
            Financial Guardrails
          </h2>

          <div className="space-y-4">
            {alerts.map((alert, i) => (
              <Card key={i} className={`border-none shadow-sm ${alert.type === 'critical' ? 'bg-red-50' : 'bg-blue-50'}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <alert.icon className={`h-4 w-4 ${alert.type === 'critical' ? 'text-red-600' : 'text-blue-600'}`} />
                    <span className={`text-xs font-bold uppercase tracking-wider ${alert.type === 'critical' ? 'text-red-700' : 'text-blue-700'}`}>
                      {alert.type}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">{alert.title}</h3>
                  <p className={`text-xs leading-relaxed ${alert.type === 'critical' ? 'text-red-700/80' : 'text-blue-700/80'}`}>
                    {alert.description}
                  </p>
                  <Button 
                    size="sm" 
                    className={`w-full ${alert.type === 'critical' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} text-white border-none`}
                  >
                    Take Action
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Cost Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Monthly Spend Cap</span>
                  <span>$1,500</span>
                </div>
                <Progress value={80} className="h-1" />
              </div>
              <p className="text-[10px] text-gray-400 italic">
                FounderPilot will auto-pause non-critical agents if you exceed $1,500.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
