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
  Info,
  Loader2,
  FileDown,
  Settings2,
  CheckCircle2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useAppStore } from "@/lib/store"
import { toast } from "sonner"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function FinancesPage() {
  const { 
    balance, setBalance, 
    monthlySpend, setMonthlySpend, 
    monthlyRevenue, setMonthlyRevenue 
  } = useAppStore()
  
  const [isExporting, setIsExporting] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [fixedAnomalies, setFixedAnomalies] = useState<Set<string>>(new Set())

  const netBurn = monthlySpend - monthlyRevenue
  const runwayMonths = netBurn > 0 ? Math.floor(balance / netBurn) : Infinity
  const runwayDays = netBurn > 0 ? Math.floor((balance / netBurn) * 30.44) : Infinity

  const categories = [
    { name: "AI APIs (Groq/OpenAI)", amount: Math.floor(monthlySpend * 0.7), percentage: 70, color: "bg-black" },
    { name: "Cloud (Vercel/AWS)", amount: Math.floor(monthlySpend * 0.17), percentage: 17, color: "bg-gray-600" },
    { name: "SaaS Subscriptions", amount: Math.floor(monthlySpend * 0.13), percentage: 13, color: "bg-gray-300" },
  ]

  const handleExport = () => {
    setIsExporting(true)
    setTimeout(() => {
      setIsExporting(false)
      toast.success("Financial report exported to PDF")
    }, 1500)
  }

  const handleConnectStripe = () => {
    setIsConnecting(true)
    setTimeout(() => {
      setIsConnecting(false)
      toast.success("Stripe account connected successfully")
    }, 2000)
  }

  const handleFixAnomaly = (id: string, reduction: number) => {
    setFixedAnomalies(prev => new Set(prev).add(id))
    setMonthlySpend(Math.max(0, monthlySpend - reduction))
    toast.success("AI Guardrail executed: Spend reduced")
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Runway & Spend</h1>
          <p className="text-gray-500 mt-1">AI-driven financial intelligence for your pre-seed round.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="bg-white" onClick={handleConnectStripe} disabled={isConnecting}>
            {isConnecting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CreditCard className="h-4 w-4 mr-2" />}
            Connect Stripe
          </Button>
          <Button size="sm" className="bg-black text-white hover:bg-gray-800" onClick={handleExport} disabled={isExporting}>
            {isExporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileDown className="h-4 w-4 mr-2" />}
            Export Report
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                <Settings2 className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Adjust Financial Stats</DialogTitle>
                <DialogDescription>
                  Modify these values to simulate different runway scenarios for your demo.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="balance" className="text-right">Balance</Label>
                  <Input 
                    id="balance" 
                    type="number" 
                    className="col-span-3" 
                    value={balance} 
                    onChange={(e) => setBalance(Number(e.target.value))} 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="spend" className="text-right">Spend</Label>
                  <Input 
                    id="spend" 
                    type="number" 
                    className="col-span-3" 
                    value={monthlySpend} 
                    onChange={(e) => setMonthlySpend(Number(e.target.value))} 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="revenue" className="text-right">Revenue</Label>
                  <Input 
                    id="revenue" 
                    type="number" 
                    className="col-span-3" 
                    value={monthlyRevenue} 
                    onChange={(e) => setMonthlyRevenue(Number(e.target.value))} 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={() => toast.success("Values updated")}>Save changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-gray-200 shadow-sm hover:border-gray-300 transition-all cursor-default">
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

        <Card className="border-gray-200 shadow-sm hover:border-gray-300 transition-all cursor-default">
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider">Net Monthly Burn</CardDescription>
            <CardTitle className="text-3xl font-bold text-red-600">-${netBurn.toLocaleString()}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-xs text-gray-500 gap-1">
              <span className="text-green-600 font-medium">+${monthlyRevenue} revenue</span>
              <span> / mo</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-black bg-black text-white shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="h-20 w-20" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs font-bold uppercase tracking-wider text-gray-400">Survival Runway</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {runwayMonths === Infinity ? "Infinity" : `${runwayMonths} Months`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] uppercase tracking-tighter font-bold">
                <span>0 Days</span>
                <span>{runwayDays === Infinity ? "No Burn" : `${runwayDays} Days Left`}</span>
              </div>
              <Progress value={runwayMonths > 12 ? 100 : (runwayMonths / 12) * 100} className="h-1.5 bg-white/20" />
              <p className="text-[10px] text-gray-400 text-right italic">
                Estimated Exhaustion: {runwayMonths === Infinity ? "Never" : "Nov 2026"}
              </p>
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
                        className={`h-full ${cat.color} rounded-full transition-all duration-1000 shadow-sm`} 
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
                    <Button variant="link" className="p-0 h-auto text-xs font-bold mt-2 text-black hover:no-underline" onClick={() => toast.info("Opening deployment logs...")}>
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
          <h2 className="text-lg font-semibold flex items-center gap-2 px-1">
            <Zap className="h-5 w-5 text-gray-500" />
            Financial Guardrails
          </h2>

          <div className="space-y-4">
            {/* Alert 1 */}
            {!fixedAnomalies.has('spike') && (
              <Card className="border-none shadow-sm bg-red-50 animate-in slide-in-from-right-4">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-xs font-bold uppercase tracking-wider text-red-700">critical</span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">API Spend Spike</h3>
                  <p className="text-xs leading-relaxed text-red-700/80">
                    Groq inference costs rose 40% this week. A runaway loop in your agent logic was detected.
                  </p>
                  <Button 
                    size="sm" 
                    className="w-full bg-red-600 hover:bg-red-700 text-white border-none shadow-sm"
                    onClick={() => handleFixAnomaly('spike', 300)}
                  >
                    Kill Runaway Logic
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Alert 2 */}
            {!fixedAnomalies.has('opt') && (
              <Card className="border-none shadow-sm bg-blue-50 animate-in slide-in-from-right-4 duration-500">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">recommendation</span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900">Pricing Optimization</h3>
                  <p className="text-xs leading-relaxed text-blue-700/80">
                    Switching your embedding model to Gemini 1.5 Flash could save you $320/month.
                  </p>
                  <Button 
                    size="sm" 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none shadow-sm"
                    onClick={() => handleFixAnomaly('opt', 320)}
                  >
                    Optimise Stack
                  </Button>
                </CardContent>
              </Card>
            )}

            {fixedAnomalies.size > 0 && (
              <div className="flex items-center gap-2 text-xs text-green-600 font-medium px-4 py-3 bg-green-50 rounded-xl border border-green-100 animate-in fade-in">
                <CheckCircle2 className="h-4 w-4" />
                {fixedAnomalies.size} financial issue{fixedAnomalies.size > 1 ? 's' : ''} resolved by AI.
              </div>
            )}
          </div>

          <Card className="border-gray-200 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 bg-gray-50/50">
              <CardTitle className="text-sm font-semibold">Spend Management</CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
                  <span>Monthly Spend Cap</span>
                  <span>$1,500</span>
                </div>
                <Progress value={(monthlySpend / 1500) * 100} className="h-1 bg-gray-100" />
              </div>
              <p className="text-[10px] text-gray-400 italic leading-tight">
                FounderPilot will auto-pause non-critical agents if you exceed $1,500 to protect your runway.
              </p>
              <Button variant="outline" size="sm" className="w-full text-[10px] h-7" onClick={() => toast.info("Adjusting spend limits...")}>
                Edit Limit
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
