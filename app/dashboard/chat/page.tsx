"use client"

import { useState, useRef, useEffect } from "react"
import { useAppStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { SendHorizonal, Sparkles, Loader2, Bot, User } from "lucide-react"

type Message = {
  role: "user" | "assistant"
  content: string
}

const SUGGESTED_PROMPTS = [
  "Why did our cloud costs spike?",
  "What should I say to the Sequoia investor?",
  "Summarise all my active risks",
  "Draft a reply to the silent lead",
  "What's the most urgent thing to fix today?",
]

export default function ChatPage() {
  const { tasks, events, risks } = useAppStore()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm FounderPilot — powered by Groq (Llama 3.3). I have full context of your Chaos Stream, pending tasks, and active risks. Ask me anything about your startup's current situation.",
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMessage: Message = { role: "user", content: text.trim() }
    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          context: { tasks, events, risks },
        }),
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || "Failed to get response")

      setMessages(prev => [...prev, { role: "assistant", content: data.reply }])
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ ${message}. Make sure \`GROQ_API_KEY\` is set in your environment variables.`,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="max-w-3xl mx-auto font-sans flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 flex items-center gap-2">
          <Bot className="h-6 w-6 text-gray-700" />
          AI Co-pilot Chat
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Context-aware AI that knows your Chaos Stream, tasks, and risks — not a generic chatbot.
        </p>
      </div>

      {/* Context indicator */}
      <div className="mb-4 flex gap-3 text-xs text-gray-500 flex-wrap">
        <span className="bg-gray-100 px-2.5 py-1 rounded-full flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-purple-500" />
          {events.length} live events
        </span>
        <span className="bg-gray-100 px-2.5 py-1 rounded-full">
          {tasks.filter(t => t.status === "pending").length} pending tasks
        </span>
        <span className="bg-gray-100 px-2.5 py-1 rounded-full">
          {risks.filter(r => !r.resolved).length} active risks
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar */}
            <div
              className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                msg.role === "user" ? "bg-gray-800" : "bg-black"
              }`}
            >
              {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-black text-white rounded-tr-sm"
                  : "bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* Loading bubble */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="shrink-0 w-8 h-8 rounded-full bg-black flex items-center justify-center">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
              <span className="text-sm text-gray-400">Groq is thinking…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts (shown only at start) */}
      {messages.length === 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map(prompt => (
            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex gap-2 bg-white border border-gray-200 rounded-xl p-2 shadow-sm"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about your startup's current situation…"
          className="flex-1 text-sm px-3 py-2 outline-none bg-transparent text-gray-900 placeholder:text-gray-400"
          disabled={isLoading}
        />
        <Button
          type="submit"
          size="sm"
          disabled={!input.trim() || isLoading}
          className="bg-black text-white hover:bg-gray-800 rounded-lg px-4"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <SendHorizonal className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  )
}
