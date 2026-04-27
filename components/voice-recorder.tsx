"use client"

import { useState, useRef } from "react"
import { Mic, Square, Loader2, Play, Plus, Trash2, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import { toast } from "sonner"

export default function VoiceRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [transcript, setTranscript] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  
  const { addTask } = useAppStore()

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" })
        handleTranscription(audioBlob)
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (err) {
      console.error("Mic access error:", err)
      toast.error("Could not access microphone")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }
  }

  const handleTranscription = async (blob: Blob) => {
    setIsTranscribing(true)
    try {
      const formData = new FormData()
      formData.append("file", blob)

      const res = await fetch("/api/ai/transcribe", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setTranscript(data.text)
    } catch (err) {
      console.error("Transcription error:", err)
      toast.error("Transcription failed")
    } finally {
      setIsTranscribing(false)
    }
  }

  const handleAddTask = () => {
    if (!transcript) return
    addTask({
      id: `voice-${Date.now()}`,
      title: transcript.slice(0, 50) + (transcript.length > 50 ? "..." : ""),
      description: transcript,
      type: "followup"
    })
    toast.success("Task added from voice note")
    setTranscript(null)
  }

  return (
    <div className="flex flex-col gap-3">
      {!transcript ? (
        <Button
          onClick={isRecording ? stopRecording : startRecording}
          variant={isRecording ? "destructive" : "outline"}
          className={`h-12 w-12 rounded-full p-0 shadow-lg transition-all ${isRecording ? "animate-pulse" : "hover:scale-110"}`}
          disabled={isTranscribing}
        >
          {isTranscribing ? <Loader2 className="h-6 w-6 animate-spin" /> : isRecording ? <Square className="h-5 w-5" /> : <Mic className="h-6 w-6" />}
        </Button>
      ) : (
        <div className="flex flex-col gap-2 bg-white border border-gray-200 p-4 rounded-xl shadow-xl animate-in slide-in-from-bottom-2">
          <p className="text-xs font-bold uppercase text-gray-400">Transcribed Note</p>
          <p className="text-sm text-gray-700 italic">"{transcript}"</p>
          <div className="flex gap-2 mt-2">
            <Button size="sm" className="bg-black hover:bg-gray-800 text-white flex-1" onClick={handleAddTask}>
              <Plus className="h-4 w-4 mr-1" /> Add as Task
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setTranscript(null)}>
              <Trash2 className="h-4 w-4 text-gray-400" />
            </Button>
          </div>
        </div>
      )}
      {isRecording && <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest text-center animate-pulse">Recording...</span>}
    </div>
  )
}
