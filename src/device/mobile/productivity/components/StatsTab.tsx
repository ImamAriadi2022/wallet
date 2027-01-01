"use client"

import React from "react"
import { motion } from "framer-motion"
import { BarChart3, TrendingUp, Clock, AlertTriangle } from "lucide-react"
import type { Task, Project } from "@/types"

interface StatsTabProps {
  tasks: Task[]
  projects: Project[]
  focusMinutesToday: number
}

export default function StatsTab({
  tasks,
  projects,
  focusMinutesToday
}: StatsTabProps) {
  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.status === "DONE").length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const highTasks = tasks.filter(t => t.priority === "HIGH").length
  const mediumTasks = tasks.filter(t => t.priority === "MEDIUM").length
  const lowTasks = tasks.filter(t => t.priority === "LOW").length

  const highCompleted = tasks.filter(t => t.priority === "HIGH" && t.status === "DONE").length
  const mediumCompleted = tasks.filter(t => t.priority === "MEDIUM" && t.status === "DONE").length
  const lowCompleted = tasks.filter(t => t.priority === "LOW" && t.status === "DONE").length

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">Statistik Produktivitas</h3>
        <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">Analisis aktivitas fokus dan pengerjaan tugas</p>
      </div>

      {/* Completion Meter Circular card */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-5 flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[9px] uppercase font-bold text-[var(--text-tertiary)]">Tingkat Penyelesaian</span>
          <p className="text-2xl font-black text-[var(--text-primary)]">{completionRate}%</p>
          <p className="text-[10px] text-[var(--text-secondary)] font-semibold mt-1">
            {completedTasks} dari {totalTasks} tugas selesai
          </p>
        </div>

        {/* Custom HTML/CSS Ring progress */}
        <div className="relative w-18 h-18 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="36"
              cy="36"
              r="30"
              className="stroke-zinc-800"
              strokeWidth="6.5"
              fill="transparent"
            />
            <circle
              cx="36"
              cy="36"
              r="30"
              className="stroke-violet-500"
              strokeWidth="6.5"
              fill="transparent"
              strokeDasharray={188.4}
              strokeDashoffset={188.4 - (188.4 * completionRate) / 100}
            />
          </svg>
          <span className="absolute text-xs font-black text-[var(--text-primary)]">{completionRate}%</span>
        </div>
      </div>

      {/* Priority Progress Bars */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4.5 space-y-3.5">
        <h4 className="text-[10px] font-black uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          Penyelesaian Berdasarkan Prioritas
        </h4>

        <div className="space-y-3">
          {/* High Priority */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold text-[var(--text-tertiary)]">
              <span className="text-[var(--text-primary)] font-extrabold">Tinggi</span>
              <span>{highCompleted} / {highTasks} Selesai</span>
            </div>
            <div className="w-full h-2 bg-[var(--background)] rounded-full overflow-hidden">
              <div
                className="h-full bg-red-500 rounded-full transition-all duration-300"
                style={{ width: `${highTasks > 0 ? (highCompleted / highTasks) * 100 : 0}%` }}
              />
            </div>
          </div>

          {/* Medium Priority */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold text-[var(--text-tertiary)]">
              <span className="text-[var(--text-primary)] font-extrabold">Sedang</span>
              <span>{mediumCompleted} / {mediumTasks} Selesai</span>
            </div>
            <div className="w-full h-2 bg-[var(--background)] rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${mediumTasks > 0 ? (mediumCompleted / mediumTasks) * 100 : 0}%` }}
              />
            </div>
          </div>

          {/* Low Priority */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold text-[var(--text-tertiary)]">
              <span className="text-[var(--text-primary)] font-extrabold">Rendah</span>
              <span>{lowCompleted} / {lowTasks} Selesai</span>
            </div>
            <div className="w-full h-2 bg-[var(--background)] rounded-full overflow-hidden">
              <div
                className="h-full bg-zinc-650 rounded-full transition-all duration-300"
                style={{ width: `${lowTasks > 0 ? (lowCompleted / lowTasks) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Focus Summary Card */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4.5 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/10">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-black text-zinc-350 uppercase tracking-wider">Durasi Fokus</h4>
          <p className="text-sm font-semibold text-[var(--text-secondary)] mt-0.5">
            Anda telah meluangkan waktu fokus sebanyak <span className="text-amber-400 font-black">{focusMinutesToday} menit</span> hari ini.
          </p>
        </div>
      </div>
    </motion.div>
  )
}
