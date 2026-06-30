"use client"

import React from "react"
import { motion } from "framer-motion"
import { CheckCircle2, ListTodo, FolderKanban, Flame, Clock } from "lucide-react"
import type { Task, Project } from "@/types"

interface DashboardTabProps {
  tasks: Task[]
  projects: Project[]
  onToggleTask: (id: string, currentStatus: string, title: string) => void
  onSwitchTab: (tab: "dashboard" | "tasks" | "projects" | "stats" | "timer") => void
  focusMinutesToday: number
}

export default function DashboardTab({
  tasks,
  projects,
  onToggleTask,
  onSwitchTab,
  focusMinutesToday
}: DashboardTabProps) {
  // Statistics calculations
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.status === "DONE").length
  const pendingTasks = totalTasks - completedTasks
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const activeProjectsCount = projects.filter(p => p.status === "ACTIVE").length

  const highPriorityTasks = tasks
    .filter(t => t.status !== "DONE" && t.priority === "HIGH")
    .slice(0, 3)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-5"
    >
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-650 to-indigo-650 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 translate-x-4 translate-y-4">
          <CheckCircle2 className="w-40 h-40" />
        </div>
        <span className="text-[9px] uppercase font-black tracking-widest bg-white/25 px-2.5 py-1 rounded-full w-fit">
          Overview Ringkasan
        </span>
        <h2 className="text-xl font-black mt-3 leading-tight">Mulai Hari Produktifmu</h2>
        <p className="text-xs text-indigo-100 font-semibold mt-1">
          Penyelesaian tugas harianmu mencapai <span className="font-black text-white text-sm">{completionRate}%</span> hari ini.
        </p>

        {/* Mini progress bar */}
        <div className="mt-4.5 bg-white/20 h-2 rounded-full overflow-hidden">
          <div
            className="bg-white h-full rounded-full transition-all duration-550"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-3">
        {/* Task Completion */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold text-zinc-500">Tugas Selesai</span>
            <ListTodo className="w-4.5 h-4.5 text-violet-400" />
          </div>
          <div>
            <p className="text-xl font-black text-white">{completedTasks} / {totalTasks}</p>
            <p className="text-[9px] text-zinc-500 font-semibold mt-0.5">{pendingTasks} tersisa</p>
          </div>
        </div>

        {/* Focus Timer */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase font-bold text-zinc-500">Focus Minutes</span>
            <Clock className="w-4.5 h-4.5 text-amber-400" />
          </div>
          <div>
            <p className="text-xl font-black text-white">{focusMinutesToday} Min</p>
            <p className="text-[9px] text-zinc-500 font-semibold mt-0.5">Fokus hari ini</p>
          </div>
        </div>
      </div>

      {/* Active Projects Widget */}
      <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4.5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <FolderKanban className="w-4 h-4 text-sky-400" />
            Proyek Aktif ({activeProjectsCount})
          </h3>
          <button
            onClick={() => onSwitchTab("projects")}
            className="text-[10px] text-violet-400 font-bold hover:underline"
          >
            Lihat Semua
          </button>
        </div>

        {projects.filter(p => p.status === "ACTIVE").slice(0, 2).map((proj) => (
          <div key={proj.id} className="space-y-1.5 p-3 rounded-xl bg-zinc-950/40 border border-zinc-850/60">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-zinc-300 truncate max-w-[70%]">{proj.name}</span>
              <span className="text-[9px] font-bold text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded-md">
                {proj.progress}%
              </span>
            </div>
            <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div className="bg-sky-400 h-full rounded-full" style={{ width: `${proj.progress}%` }} />
            </div>
          </div>
        ))}

        {activeProjectsCount === 0 && (
          <div className="text-center py-2 text-zinc-500 text-xs">Belum ada proyek aktif.</div>
        )}
      </div>

      {/* High Priority Tasks */}
      <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4.5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-red-400" />
            Tugas Prioritas Tinggi
          </h3>
          <button
            onClick={() => onSwitchTab("tasks")}
            className="text-[10px] text-violet-400 font-bold hover:underline"
          >
            Semua Tugas
          </button>
        </div>

        <div className="space-y-2">
          {highPriorityTasks.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between bg-zinc-950/40 border border-zinc-850/60 rounded-xl px-3.5 py-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <button
                  onClick={() => onToggleTask(t.id, t.status, t.title)}
                  className="mt-0.5 w-4 h-4 rounded-full border border-red-500/40 flex items-center justify-center shrink-0"
                >
                  <div className="w-2 h-2 rounded-full bg-red-500/20" />
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-300 truncate">{t.title}</p>
                  <p className="text-[9px] text-zinc-500 font-semibold mt-0.5">{t.dueDate || "No due date"}</p>
                </div>
              </div>
              <span className="text-[8px] font-black uppercase tracking-wider bg-red-550/10 text-red-400 border border-red-900/20 px-2 py-0.5 rounded-md">
                Tinggi
              </span>
            </div>
          ))}

          {highPriorityTasks.length === 0 && (
            <div className="text-center py-4 text-zinc-500 text-xs">Semua tugas prioritas tinggi selesai! 🎉</div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
