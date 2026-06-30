"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { ArrowLeft, ListTodo, Target, FileText, Circle, Gift } from "lucide-react"
import { useCategory } from "@/context/CategoryContext"
import { cn } from "@/design-system/shared/utilities/cn"
import Link from "next/link"

export default function MobileProductivityWorkspace() {
  const { tasks, goals, updateTaskStatus, addActivityLog } = useApp()
  const { setActiveCategory } = useCategory()

  const activeTasks = tasks.filter((t) => t?.status !== "DONE").slice(0, 5)
  const activeGoals = goals.filter((g) => g && g.category !== "FINANCE" && g.category !== "TRAVEL").slice(0, 3)

  const handleTaskToggle = (taskId: string, currentStatus: string, title: string) => {
    const nextStatus = currentStatus === "DONE" ? "TODO" : "DONE"
    updateTaskStatus(taskId, nextStatus)
    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: nextStatus === "DONE" ? "Tugas Selesai" : "Tugas Diaktifkan",
      description: `${nextStatus === "DONE" ? "Menyelesaikan" : "Membuka kembali"} tugas '${title}'.`,
      timestamp: new Date().toISOString(),
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-zinc-950 pb-24"
    >
      {/* Header */}
      <div className="px-4 pt-6 pb-4 flex items-center gap-3">
        <button onClick={() => setActiveCategory("home")}>
          <ArrowLeft className="w-5 h-5 text-zinc-400" />
        </button>
        <div>
          <h1 className="text-lg font-black text-white">Productivity</h1>
          <p className="text-[10px] text-zinc-500">Task, Notes & Wishlist</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Tasks", icon: ListTodo, href: "/tasks", color: "text-violet-400 bg-violet-500/10" },
            { label: "Wishlist", icon: Gift, href: "/wishlist", color: "text-emerald-400 bg-emerald-500/10" },
            { label: "Notes", icon: FileText, href: "/projects", color: "text-sky-400 bg-sky-500/10" },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl p-3 border border-zinc-800",
                  item.color
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Active Tasks */}
      <div className="px-4 mb-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
          Active Tasks ({activeTasks.length})
        </h3>
        <div className="space-y-2">
          {activeTasks.map((t) => (
            <div
              key={t.id}
              className="flex items-start gap-3 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3"
            >
              <button
                onClick={() => handleTaskToggle(t.id, t.status, t.title)}
                className="mt-0.5 text-zinc-500 hover:text-violet-400"
              >
                <Circle className="w-4 h-4" />
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-zinc-300">{t.title}</p>
                <p className="text-[9px] text-zinc-600 mt-0.5">{t.dueDate || "No due date"}</p>
              </div>
              {t.priority === "HIGH" && (
                <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-400">
                  High
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Active Wishlist */}
      <div className="px-4">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-2">
          Wishlist ({goals.filter((g) => g && g.category !== "FINANCE" && g.category !== "TRAVEL").length})
        </h3>
        <div className="space-y-2">
          {activeGoals.map((g) => {
            const progress = g.targetValue > 0 ? (g.currentValue / g.targetValue) * 100 : 0
            return (
              <div key={g.id} className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-zinc-300">{g.title}</span>
                  <span className="text-[9px] font-bold text-zinc-500">{progress.toFixed(0)}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-violet-500"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
