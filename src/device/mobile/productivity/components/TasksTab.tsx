"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Check, Circle, Trash2, Calendar, ShieldAlert } from "lucide-react"
import type { Task } from "@/types"

interface TasksTabProps {
  tasks: Task[]
  onToggleTask: (id: string, currentStatus: string, title: string) => void
  onAddTask: (taskTitle: string, priority: "HIGH" | "MEDIUM" | "LOW", dueDate: string) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
}

export default function TasksTab({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask
}: TasksTabProps) {
  const [filter, setFilter] = useState<"ALL" | "TODO" | "DONE" | "HIGH">("ALL")
  const [isAdding, setIsAdding] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newPriority, setNewPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("MEDIUM")
  const [newDueDate, setNewDueDate] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Filters calculation
  const filteredTasks = tasks.filter(t => {
    if (filter === "TODO") return t.status !== "DONE"
    if (filter === "DONE") return t.status === "DONE"
    if (filter === "HIGH") return t.priority === "HIGH" && t.status !== "DONE"
    return true
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    setSubmitting(true)
    await onAddTask(newTitle.trim(), newPriority, newDueDate)
    setNewTitle("")
    setNewPriority("MEDIUM")
    setNewDueDate("")
    setIsAdding(false)
    setSubmitting(false)
  }

  const priorityColors = {
    HIGH: "bg-red-500/10 text-red-400 border-red-900/20",
    MEDIUM: "bg-amber-500/10 text-amber-400 border-amber-900/20",
    LOW: "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border)]",
    URGENT: "bg-rose-500/15 text-rose-500 border-rose-900/30"
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {/* Header and Add button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-[var(--text-secondary)]">Daftar Tugas</h3>
          <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">Kelola tugas dan aktivitas harian</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-750 text-white px-3 py-2 rounded-xl text-xs font-black transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tugas Baru</span>
        </button>
      </div>

      {/* Adding Form Section */}
      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5 overflow-hidden"
          >
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Judul Tugas</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Cth: Siapkan materi presentasi"
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Prioritas</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-2 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-violet-500 appearance-none"
                >
                  <option value="HIGH">Tinggi</option>
                  <option value="MEDIUM">Sedang</option>
                  <option value="LOW">Rendah</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-[var(--text-tertiary)]">Tenggat Waktu</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--border)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-violet-600 disabled:opacity-50 text-white font-black text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-98 transition-transform"
            >
              {submitting ? "Menyimpan..." : "Simpan Tugas"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <div className="flex bg-[var(--surface)] border border-[var(--border)] p-1 rounded-xl">
        {(["ALL", "TODO", "DONE", "HIGH"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all duration-200 ${
              filter === tab
                ? "bg-[var(--surface-secondary)] text-[var(--text-primary)] shadow-sm"
                : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab === "ALL" && "Semua"}
            {tab === "TODO" && "Todo"}
            {tab === "DONE" && "Done"}
            {tab === "HIGH" && "Penting"}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="space-y-2.5">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between bg-[var(--surface)] border border-[var(--border)] rounded-2xl px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => onToggleTask(t.id, t.status, t.title)}
                  className="text-[var(--text-tertiary)] hover:text-violet-400 shrink-0"
                >
                  {t.status === "DONE" ? (
                    <div className="w-5.5 h-5.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  ) : (
                    <Circle className="w-5.5 h-5.5 text-zinc-700" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold ${t.status === "DONE" ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]"}`}>
                    {t.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-[9px] text-[var(--text-tertiary)] font-semibold">
                    {t.dueDate && (
                      <span className="flex items-center gap-1 shrink-0">
                        <Calendar className="w-3 h-3 text-[var(--text-tertiary)]" />
                        {t.dueDate}
                      </span>
                    )}
                    <span className={`text-[8px] font-black uppercase px-1.5 py-0.25 rounded-md border ${priorityColors[t.priority]}`}>
                      {t.priority === "HIGH" ? "Tinggi" : t.priority === "MEDIUM" ? "Sedang" : "Rendah"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onDeleteTask(t.id)}
                className="text-[var(--text-tertiary)] hover:text-red-400 p-1 duration-150 shrink-0 ml-3"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-[var(--text-tertiary)] text-xs">Belum ada tugas di daftar ini.</div>
        )}
      </div>
    </motion.div>
  )
}
