"use client"

import { Task } from "@/types"
import TaskCard from "./TaskCard"
import TaskEmptyState from "./TaskEmptyState"

interface TaskBoardProps {
  filteredTasks: Task[]
  statuses: readonly string[]
  statusColors: Record<string, string>
  activeMenuId: string | null
  onToggleMenu: (id: string | null) => void
  onOpenEdit: (task: Task) => void
  onDuplicate: (id: string) => void
  onAIBreakdown: (task: Task) => void
  onConvertToProject: (task: Task) => void
  onDelete: (task: Task) => void
  getProjectName: (projId?: string) => string
  getProjectColor: (projId?: string) => string
}

export default function TaskBoard({
  filteredTasks,
  statuses,
  statusColors,
  activeMenuId,
  onToggleMenu,
  onOpenEdit,
  onDuplicate,
  onAIBreakdown,
  onConvertToProject,
  onDelete,
  getProjectName,
  getProjectColor,
}: TaskBoardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
      {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Tasks kanban statuses', { count: filteredTasks.length }); return null })()}
      {statuses.map((status) => {
        const statusTasks = filteredTasks.filter((t) => t.status === status)

        return (
          <div
            key={status}
            className="bg-zinc-100/50 dark:bg-zinc-950/20 p-3 rounded-2xl border border-zinc-200/40 dark:border-zinc-850/60 min-h-[500px] flex flex-col space-y-3"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${statusColors[status]}`}>
                  {status}
                </span>
                <span className="text-[10px] font-black text-zinc-400">
                  {statusTasks.length}
                </span>
              </div>
            </div>

            {/* Cards Container */}
            <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[700px] pr-0.5 no-scrollbar">
              {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Kanban tasks', { status, count: statusTasks.length }); return null })()}
              {statusTasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  activeMenuId={activeMenuId}
                  onToggleMenu={onToggleMenu}
                  onOpenEdit={onOpenEdit}
                  onDuplicate={onDuplicate}
                  onAIBreakdown={onAIBreakdown}
                  onConvertToProject={onConvertToProject}
                  onDelete={onDelete}
                  getProjectName={getProjectName}
                  getProjectColor={getProjectColor}
                />
              ))}
              {statusTasks.length === 0 && (
                <TaskEmptyState type="kanban" />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
