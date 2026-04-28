"use client"

import { useState } from "react"
import { CheckCircle2, Circle, Plus, Trash2, Tag, Calendar, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import ScheduleEventModal from "@/components/schedule-event-modal"
import { useAppStore } from "@/lib/store"

export default function TasksPage() {
  const { tasks, completeTask, addTask, setTasks } = useAppStore()
  const [newTaskTitle, setNewTaskTitle] = useState("")

  const pendingTasks = tasks.filter(t => t.status === "pending")
  const completedTasks = tasks.filter(t => t.status === "completed")

  const handleAddTask = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!newTaskTitle.trim()) return

    addTask({
      id: `manual-${Date.now()}`,
      title: newTaskTitle,
      description: "Added manually",
      type: "followup"
    })
    setNewTaskTitle("")
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id))
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Founder Tasks</h1>
        <p className="text-gray-500 mt-1">Keep track of your daily execution and high-priority client work.</p>
        <div className="mt-4">
          <ScheduleEventModal>
            <Button variant="outline">Schedule Event</Button>
          </ScheduleEventModal>
        </div>
      </div>

      {/* Add Task Input */}
      <form onSubmit={handleAddTask} className="flex gap-2">
        <Input 
          placeholder="Add a new task (e.g., Follow up with Paul about the pitch deck)" 
          className="h-12 text-lg shadow-sm"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
        />
        <Button type="submit" size="lg" className="bg-black hover:bg-gray-800 px-8">
          <Plus className="h-5 w-5 mr-2" /> Add Task
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-3 space-y-6">
          {/* Pending Tasks */}
          <section>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Circle className="h-4 w-4" /> To Do ({pendingTasks.length})
            </h2>
            <div className="space-y-3">
              {pendingTasks.length > 0 ? (
                pendingTasks.map((task) => (
                  <Card key={task.id} className="border-gray-200 group hover:border-gray-300 transition-all shadow-sm">
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 flex-1">
                        <button 
                          onClick={() => completeTask(task.id)}
                          className="h-6 w-6 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-black transition-colors"
                        >
                          <div className="h-3 w-3 bg-black rounded-full opacity-0 group-hover:opacity-10 transition-opacity" />
                        </button>
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium text-gray-900">{task.title}</p>
                          <p className="text-xs text-gray-500 truncate max-w-md">{task.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <ScheduleEventModal defaultTitle={task.title}>
                          <Button variant="outline" size="sm">Schedule Event</Button>
                        </ScheduleEventModal>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter ${
                          task.type === "email" ? "bg-blue-50 text-blue-700" :
                          task.type === "rollback" ? "bg-red-50 text-red-700" :
                          "bg-gray-100 text-gray-600"
                        }`}>
                          {task.type}
                        </span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="p-12 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                  <CheckCircle2 className="h-8 w-8 text-green-200 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">Everything done! Relax or add a new task.</p>
                </div>
              )}
            </div>
          </section>

          {/* Completed Tasks */}
          {completedTasks.length > 0 && (
            <section className="opacity-60">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Recently Completed
              </h2>
              <div className="space-y-2">
                {completedTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-gray-600 line-through">{task.title}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400" onClick={() => deleteTask(task.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="border-gray-100 shadow-none bg-gray-50/50">
            <CardContent className="p-4 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-2">
                  <Tag className="h-3 w-3" /> Categories
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Client Outreach</span>
                    <span className="font-bold">4</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Product/Dev</span>
                    <span className="font-bold">2</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Investor Relations</span>
                    <span className="font-bold">1</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-2">
                  <AlertCircle className="h-3 w-3" /> Efficiency Tip
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  You have 3 tasks related to "emails". Use <strong>AI Briefing</strong> to generate responses for them in one go.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
