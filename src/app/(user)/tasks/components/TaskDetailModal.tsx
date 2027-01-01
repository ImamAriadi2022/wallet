"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X, Calendar, FolderKanban, Flag, CheckSquare, Square,
  Plus, Trash2, Edit2, ListChecks,
} from "lucide-react"
import type { Task } from "@/types"
import { formatDate } from "@/lib/formatter"

interface TaskDetailModalProps {
  task: Task | null
  onClose: () => void
  statuses: readonly string[]
  priorities: readonly string[]
  onStatusChange: (id: string, status: Task["status"], title: string) => void
  onPriorityChange: (id: string, priority: Task["priority"]) => void
  onChecklistChange: (id: string, nextChecklist: { id: string; title: string; isDone: boolean }[]) => void
  onOpenEdit: (task: Task) => void
  onDelete: (task: Task) => void
  getProjectName: (projId?: string) => string
  getProjectColor: (projId?: string) => string
}

const statusLabelMap: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  DONE: "Done",
  CANCELLED: "Cancelled",
}

export default function TaskDetailModal({
  task,
  onClose,
  statuses,
  priorities,
  onStatusChange,
  onPriorityChange,
  onChecklistChange,
  onOpenEdit,
  onDelete,
  getProjectName,
  getProjectColor,
}: TaskDetailModalProps) {
  const [newItemTitle, setNewItemTitle] = useState("")

  if (!task) return null

  const checklist = task.checklist ?? []
  const doneCount = checklist.filter((i) => i.isDone).length
  const totalCount = checklist.length
  const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

  const handleToggleItem = (itemId: string) => {
    const next = checklist.map((item) =>
      item.id === itemId ? { ...item, isDone: !item.isDone } : item
    )
    onChecklistChange(task.id, next)
  }

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newItemTitle.trim()
    if (!trimmed) return
    const next = [
      ...checklist,
      { id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: trimmed, isDone: false },
    ]
    onChecklistChange(task.id, next)
    setNewItemTitle("")
  }

  const handleRemoveItem = (itemId: string) => {
    const next = checklist.filter((item) => item.id !== itemId)
    onChecklistChange(task.id, next)
  }

  const formattedDue = task.dueDate ? formatDate(task.dueDate) : "Tanpa tenggat"

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.16 }}
          className="relative w-full max-w-xl max-h-[88vh] flex flex-col bg-[var(--surface-elevated)] border border-[var(--border)] rounded-[18px] shadow-[var(--shadow-modal)] z-10 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--border)]">
            <div className="min-w-0 space-y-2">
              {task.labels && task.labels.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {task.labels.map((l) => (
                    <span
                      key={l.id}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)]"
                    >
                      {l.name}
                    </span>
                  ))}
                </div>
              )}
              <h3 className="text-[19px] font-semibold tracking-tight text-[var(--text-primary)] leading-snug">
                {task.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors shrink-0 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-tertiary)] block">Status</span>
                <select
                  value={task.status}
                  onChange={(e) => onStatusChange(task.id, e.target.value as Task["status"], task.title)}
                  className="nx-select py-1.5 px-2.5 text-[12px] font-medium cursor-pointer"
                >
                  {statuses.map((st) => (
                    <option key={st} value={st}>
                      {statusLabelMap[st] || st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-tertiary)] flex items-center gap-1">
                  <Flag className="w-3 h-3" strokeWidth={1.75} />
                  Prioritas
                </span>
                <select
                  value={task.priority}
                  onChange={(e) => onPriorityChange(task.id, e.target.value as Task["priority"])}
                  className="nx-select py-1.5 px-2.5 text-[12px] font-medium cursor-pointer"
                >
                  {priorities.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-tertiary)] flex items-center gap-1">
                  <Calendar className="w-3 h-3" strokeWidth={1.75} />
                  Tenggat
                </span>
                <div className="px-2.5 py-1.5 rounded-[10px] bg-[var(--surface-secondary)] border border-[var(--border)] text-[12px] font-medium text-[var(--text-primary)] tabular-nums truncate">
                  {formattedDue}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-tertiary)] flex items-center gap-1">
                  <FolderKanban className="w-3 h-3" strokeWidth={1.75} />
                  Proyek
                </span>
                <div className="px-2.5 py-1.5 rounded-[10px] bg-[var(--surface-secondary)] border border-[var(--border)] text-[12px] font-medium text-[var(--text-primary)] flex items-center gap-1.5 truncate">
                  {task.projectId ? (
                    <>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: getProjectColor(task.projectId) }}
                      />
                      <span className="truncate">{getProjectName(task.projectId)}</span>
                    </>
                  ) : (
                    <span className="text-[var(--text-tertiary)] truncate">Tanpa proyek</span>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <h4 className="text-[12px] font-medium text-[var(--text-secondary)]">Deskripsi</h4>
              <p className="text-[13px] text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap bg-[var(--surface-secondary)]/60 border border-[var(--border)] rounded-[12px] p-3.5">
                {task.description || (
                  <span className="text-[var(--text-tertiary)] italic">Belum ada deskripsi.</span>
                )}
              </p>
            </div>

            {/* Interactive Checklist */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-[13px] font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} />
                  Checklist
                </h4>
                {totalCount > 0 && (
                  <span className="text-[12px] font-medium text-[var(--text-secondary)] tabular-nums">
                    {doneCount}/{totalCount} selesai ({progress}%)
                  </span>
                )}
              </div>

              {totalCount > 0 && (
                <div className="flex gap-1 w-full">
                  {checklist.map((item) => (
                    <div
                      key={item.id}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        item.isDone ? "bg-[var(--accent)]" : "bg-[var(--separator)]/60"
                      }`}
                    />
                  ))}
                </div>
              )}

              <div className="rounded-[12px] border border-[var(--border)] divide-y divide-[var(--border)] overflow-hidden bg-[var(--surface)]">
                {checklist.length === 0 ? (
                  <div className="py-5 px-4 text-center text-[12px] text-[var(--text-tertiary)]">
                    Belum ada item checklist. Tambahkan langkah kecil di bawah ini.
                  </div>
                ) : (
                  checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-[var(--surface-secondary)]/50 transition-colors group"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleItem(item.id)}
                        className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        {item.isDone ? (
                          <CheckSquare className="w-4 h-4 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
                        )}
                        <span
                          className={`text-[13px] leading-snug break-words ${
                            item.isDone
                              ? "line-through text-[var(--text-tertiary)]"
                              : "text-[var(--text-primary)]"
                          }`}
                        >
                          {item.title}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1.5 rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer shrink-0"
                        aria-label={`Hapus ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Quick Add Checklist Item */}
              <form onSubmit={handleAddItem} className="flex gap-2">
                <input
                  type="text"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder="Tambah item checklist..."
                  className="nx-input flex-1 py-2 text-[13px]"
                />
                <button
                  type="submit"
                  disabled={!newItemTitle.trim()}
                  className="nx-button-secondary px-3.5 py-2 text-[13px] whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                  <span>Tambah</span>
                </button>
              </form>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[var(--border)] bg-[var(--surface-secondary)]/40">
            <button
              type="button"
              onClick={() => {
                onClose()
                onDelete(task)
              }}
              className="text-[13px] font-medium text-[var(--danger)] hover:bg-[var(--danger)]/10 px-3 py-2 rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
              <span>Hapus</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="nx-button-secondary px-4 py-2 text-[13px]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenEdit(task)
                }}
                className="nx-button-primary px-4 py-2 text-[13px]"
              >
                <Edit2 className="w-4 h-4" strokeWidth={1.75} />
                <span>Edit Tugas</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
