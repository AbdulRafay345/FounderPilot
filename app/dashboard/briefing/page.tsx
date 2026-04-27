"use client"

import { useAppStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { ArrowRight, Zap, CheckCircle2 } from "lucide-react"

export default function BriefingPage() {
  const { tasks, completeTask } = useAppStore()

  const pendingTasks = tasks.filter(t => t.status === "pending")
  const completedTasks = tasks.filter(t => t.status === "completed")

  return (
    <div className="max-w-4xl mx-auto font-sans">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 flex items-center gap-2">
          <Zap className="h-6 w-6 text-gray-700" /> Today's Founder Briefing
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          The top tasks you MUST do today. Auto Follow-up Agents have pre-drafted your replies.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mb-8">
        <div className="bg-gray-50/80 p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="font-semibold text-gray-900">Pending Decisions ({pendingTasks.length})</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {pendingTasks.map((task, index) => (
            <div key={task.id} className="p-6 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-start gap-4">
                <div className="mt-0.5 bg-black text-white font-medium w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 text-sm">{task.title}</h4>
                  <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                  
                  {task.draft && (
                    <div className="mt-4 bg-gray-50 border border-gray-200 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 font-serif italic">
                        "{task.draft}"
                      </p>
                    </div>
                  )}
                  
                  <div className="mt-4 flex items-center gap-3">
                    <Button 
                      size="sm" 
                      className="bg-black text-white hover:bg-gray-800 rounded-full"
                      onClick={() => completeTask(task.id)}
                    >
                      {task.type === "email" || task.type === "followup" ? (
                        <><ArrowRight className="h-4 w-4 mr-2" /> 1-Click Send</>
                      ) : (
                        <><CheckCircle2 className="h-4 w-4 mr-2" /> Execute Action</>
                      )}
                    </Button>
                    {task.draft && (
                      <Button size="sm" variant="ghost" className="text-gray-500">Edit Draft</Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {pendingTasks.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              You're all caught up! No critical decisions pending.
            </div>
          )}
        </div>
      </div>

      {completedTasks.length > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl shadow-sm overflow-hidden opacity-70">
          <div className="bg-gray-100/80 p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-700">Completed Decisions ({completedTasks.length})</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {completedTasks.map(task => (
              <div key={task.id} className="p-4 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-700 line-through">{task.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
