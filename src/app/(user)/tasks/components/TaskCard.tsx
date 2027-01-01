"use client"

import { AnimatePresence, motion } from "framer-motion"
import {
  Calendar, MoreVertical, Edit2, Copy,
  FolderKanban, Trash2, Flag, ListChecks, Eye,
} from "lucide-react"
import { Task } from "@/types"
import { formatShortDate } from "@/lib/formatter"

interface TaskCardProps {
  task: Task
  activeMenuId: string | null
  onToggleMenu: (id: string | null) => void
  onOpenDetail: (task: Task) => void
  onOpenEdit: (task: Task) => void
  onDuplicate: (id: string) => void
  onConvertToProject: (task: Task) => void
  onDelete: (task: Task) => void
  getProjectName: (projId?: string) => string
  getProjectColor: (projId?: string) => string
  onDragStart?: (e: React.DragEvent<HTMLDivElement>, task: Task) => void
  isDragging?: boolean
}

const labelPillColors = [
  "bg-rose-500/12 text-rose-600 dark:text-rose-400",
  "bg-blue-500/12 text-blue-600 dark:text-blue-400",
  "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/12 text-amber-700 dark:text-amber-400",
  "bg-violet-500/12 text-violet-600 dark:text-violet-400",
]

export default function TaskCard({
  task,
  activeMenuId,
  onToggleMenu,
  onOpenDetail,
  onOpenEdit,
  onDuplicate,
  onConvertToProject,
  onDelete,
  getProjectName,
  getProjectColor,
  onDragStart,
  isDragging = false,
}: TaskCardProps) {
  const checklist = task.checklist ?? []
  const doneCount = checklist.filter((c) => c.isDone).length
  const totalCount = checklist.length

  const priorityStyle =
    task.priority === "HIGH" || task.priority === "URGENT"
      ? "bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/20"
      : task.priority === "MEDIUM"
        ? "bg-[var(--warning)]/12 text-[var(--warning)] border-[var(--warning)]/20"
        : "bg-[var(--info)]/10 text-[var(--info)] border-[var(--info)]/20"

  const priorityLabel =
    task.priority === "HIGH"
      ? "High"
      : task.priority === "URGENT"
        ? "Urgent"
        : task.priority === "MEDIUM"
          ? "Medium"
          : "Low"

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart?.(e, task)}
      onClick={() => onOpenDetail(task)}
      className={`bg-[var(--surface)] p-4 rounded-[14px] border border-[var(--border)] shadow-[var(--shadow-card)] hover:border-[var(--separator)] transition-all space-y-3 group relative cursor-grab active:cursor-grabbing select-none ${
        isDragging ? "opacity-45 scale-[0.98]" : ""
      }`}
    >
      {/* Top row: Label pills + context menu */}
      <div className="flex items-start justify-between gap-2 pr-6">
        <div className="flex flex-wrap gap-1.5 min-h-[18px]">
          {task.labels && task.labels.length > 0 ? (
            task.labels.map((l, idx) => (
              <span
                key={l.id}
                className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${labelPillColors[idx % labelPillColors.length]}`}
              >
                {l.name}
              </span>
            ))
          ) : (
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">
              Tugas
            </span>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <div>
        <h4 className="text-[14px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
          {task.title}
        </h4>
        {task.description && (
          <p className="text-[12px] text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Segmented Checklist Progress Bar (Camel Kanban reference) */}
      {totalCount > 0 && (
        <div className="flex items-center gap-2 pt-0.5">
          <ListChecks className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
          <div className="flex gap-1 flex-1">
            {checklist.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  item.isDone ? "bg-[var(--accent)]" : "bg-[var(--separator)]/65"
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums shrink-0">
            {doneCount}/{totalCount}
          </span>
        </div>
      )}

      {/* Meta Pills: Priority & Project */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-[7px] border ${priorityStyle}`}>
          <Flag className="w-3 h-3" strokeWidth={1.75} />
          {priorityLabel}
        </span>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-[7px] bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border)] max-w-[150px]">
          {task.projectId ? (
            <>
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: getProjectColor(task.projectId) }}
              />
              <span className="truncate">{getProjectName(task.projectId)}</span>
            </>
          ) : (
            <>
              <FolderKanban className="w-3 h-3 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
              <span className="truncate">Tanpa proyek</span>
            </>
          )}
        </span>
      </div>

      {/* Footer: Due date */}
      <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border)]">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
          <Calendar className="w-3 h-3 text-[var(--text-tertiary)]" strokeWidth={1.75} />
          <span>{task.dueDate ? formatShortDate(task.dueDate) : "Tanpa tenggat"}</span>
        </div>
      </div>

      {/* Three dot context menu */}
      <div
        className="absolute top-3 right-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleMenu(activeMenuId === task.id ? null : task.id)
          }}
          className="p-1 rounded-[7px] hover:bg-[var(--surface-secondary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          aria-label="Menu tugas"
        >
          <MoreVertical className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <AnimatePresence>
          {activeMenuId === task.id && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => onToggleMenu(null)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 mt-1 w-44 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-[12px] shadow-[var(--shadow-elevated)] z-20 p-1 space-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    onToggleMenu(null)
                    onOpenDetail(task)
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-medium rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors text-left cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                  <span>Lihat Detail</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEdit(task)}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-medium rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors text-left cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-[var(--info)]" strokeWidth={1.75} />
                  <span>Edit Tugas</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDuplicate(task.id)
                    onToggleMenu(null)
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-medium rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors text-left cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[var(--warning)]" strokeWidth={1.75} />
                  <span>Duplikasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConvertToProject(task)
                    onToggleMenu(null)
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-medium rounded-[8px] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors text-left cursor-pointer"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-[var(--success)]" strokeWidth={1.75} />
                  <span>Jadikan Proyek</span>
                </button>
                <div className="border-t border-[var(--border)] my-1" />
                <button
                  type="button"
                  onClick={() => {
                    onDelete(task)
                    onToggleMenu(null)
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-medium rounded-[8px] text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors text-left cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Hapus Tugas</span>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
