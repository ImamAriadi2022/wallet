"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Task } from "@/types"
import TaskCard from "./TaskCard"

interface TaskBoardProps {
  filteredTasks: Task[]
  statuses: readonly Task["status"][]
  activeMenuId: string | null
  onToggleMenu: (id: string | null) => void
  onOpenDetail: (task: Task) => void
  onOpenEdit: (task: Task) => void
  onQuickAdd: (status: Task["status"]) => void
  onMoveTask: (taskId: string, newStatus: Task["status"], title: string) => void
  onDuplicate: (id: string) => void
  onConvertToProject: (task: Task) => void
  onDelete: (task: Task) => void
  getProjectName: (projId?: string) => string
  getProjectColor: (projId?: string) => string
}

const columnMeta: Record<string, { label: string; subtitle: string; dot: string; tint: string }> = {
  TODO: {
    label: "To Do",
    subtitle: "Siap dikerjakan berikutnya",
    dot: "border-rose-500",
    tint: "bg-rose-500/[0.045] dark:bg-rose-500/[0.05] border-rose-500/15",
  },
  IN_PROGRESS: {
    label: "In Progress",
    subtitle: "Sedang aktif dikerjakan",
    dot: "border-sky-500",
    tint: "bg-sky-500/[0.045] dark:bg-sky-500/[0.05] border-sky-500/15",
  },
  REVIEW: {
    label: "In Review",
    subtitle: "Menunggu peninjauan",
    dot: "border-amber-500",
    tint: "bg-amber-500/[0.045] dark:bg-amber-500/[0.05] border-amber-500/15",
  },
  DONE: {
    label: "Done",
    subtitle: "Tugas selesai",
    dot: "border-emerald-500 bg-emerald-500",
    tint: "bg-emerald-500/[0.045] dark:bg-emerald-500/[0.05] border-emerald-500/15",
  },
}

export default function TaskBoard({
  filteredTasks,
  statuses,
  activeMenuId,
  onToggleMenu,
  onOpenDetail,
  onOpenEdit,
  onQuickAdd,
  onMoveTask,
  onDuplicate,
  onConvertToProject,
  onDelete,
  getProjectName,
  getProjectColor,
}: TaskBoardProps) {
  const [draggingTask, setDraggingTask] = useState<Task | null>(null)
  const [dragOverStatus, setDragOverStatus] = useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, task: Task) => {
    setDraggingTask(task)
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", task.id)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, status: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    if (dragOverStatus !== status) setDragOverStatus(status)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: Task["status"]) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData("text/plain") || draggingTask?.id
    const moved = filteredTasks.find((t) => t.id === taskId) || draggingTask
    if (moved && moved.status !== targetStatus) {
      onMoveTask(moved.id, targetStatus, moved.title)
    }
    setDraggingTask(null)
    setDragOverStatus(null)
  }

  const handleDragEnd = () => {
    setDraggingTask(null)
    setDragOverStatus(null)
  }

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start"
      onDragEnd={handleDragEnd}
    >
      {statuses.map((status) => {
        const statusTasks = filteredTasks.filter((t) => t.status === status)
        const meta = columnMeta[status] ?? {
          label: status,
          subtitle: "",
          dot: "border-[var(--separator)]",
          tint: "bg-[var(--surface-secondary)] border-[var(--border)]",
        }
        const isDropTarget = dragOverStatus === status && draggingTask?.status !== status

        return (
          <div
            key={status}
            onDragOver={(e) => handleDragOver(e, status)}
            onDragLeave={() => {
              if (dragOverStatus === status) setDragOverStatus(null)
            }}
            onDrop={(e) => handleDrop(e, status)}
            className={`p-3 rounded-[18px] border min-h-[480px] flex flex-col gap-3 transition-all ${meta.tint} ${
              isDropTarget
                ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--background)]"
                : ""
            }`}
          >
            {/* Column Header */}
            <div className="px-1 pt-0.5 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${meta.dot}`} />
                  <h3 className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                    {meta.label}
                  </h3>
                  <span className="text-[11px] font-medium text-[var(--text-secondary)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full tabular-nums">
                    {statusTasks.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickAdd(status)}
                  className="w-7 h-7 rounded-[7px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
                  title={`Tambah tugas di ${meta.label}`}
                  aria-label={`Tambah tugas di ${meta.label}`}
                >
                  <Plus className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
              {meta.subtitle && (
                <p className="text-[11px] text-[var(--text-tertiary)] pl-5 truncate">
                  {meta.subtitle}
                </p>
              )}
            </div>

            {/* Cards Container */}
            <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[700px] pr-0.5">
              {statusTasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  activeMenuId={activeMenuId}
                  onToggleMenu={onToggleMenu}
                  onOpenDetail={onOpenDetail}
                  onOpenEdit={onOpenEdit}
                  onDuplicate={onDuplicate}
                  onConvertToProject={onConvertToProject}
                  onDelete={onDelete}
                  getProjectName={getProjectName}
                  getProjectColor={getProjectColor}
                  onDragStart={handleDragStart}
                  isDragging={draggingTask?.id === t.id}
                />
              ))}

              {statusTasks.length === 0 && (
                <div className={`py-8 px-4 rounded-[12px] border border-dashed text-center text-[12px] transition-colors ${
                  isDropTarget
                    ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-subtle)]/40"
                    : "border-[var(--border)] text-[var(--text-tertiary)]"
                }`}>
                  {isDropTarget ? "Lepas di sini" : "Belum ada tugas"}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
