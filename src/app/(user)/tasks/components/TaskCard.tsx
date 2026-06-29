"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useApp } from "@/context/AppContext"
import {
  Calendar, MoreVertical, Edit2, Copy, Sparkles,
  FolderKanban, Trash2
} from "lucide-react"
import { Task } from "@/types"

interface TaskCardProps {
  task: Task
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

export default function TaskCard({
  task,
  activeMenuId,
  onToggleMenu,
  onOpenEdit,
  onDuplicate,
  onAIBreakdown,
  onConvertToProject,
  onDelete,
  getProjectName,
  getProjectColor,
}: TaskCardProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/50 dark:border-zinc-800/70 shadow-sm hover:shadow-md transition-all space-y-3 group relative">
      {task.projectId && (
        <div className="flex items-center gap-1">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: getProjectColor(task.projectId) }}
          />
          <span className="text-[9px] font-black text-zinc-500">
            {getProjectName(task.projectId)}
          </span>
        </div>
      )}

      <div>
        <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1 leading-snug">
          {task.title}
        </h4>
        <p className="text-[10px] text-zinc-500 dark:text-zinc-405 mt-1 line-clamp-3 leading-relaxed font-semibold">
          {task.description}
        </p>
      </div>

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.map((l) => (
            <span
              key={l.id}
              className="text-[8px] font-black text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-850 px-1.5 py-0.5 rounded border border-zinc-200/10"
            >
              {l.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-400">
          <Calendar className="w-3 h-3 text-zinc-400" />
          <span>{task.dueDate}</span>
        </div>

        <div className="flex items-center gap-1">
          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${
            task.priority === "HIGH"
              ? "text-red-500 bg-red-500/10 border border-red-500/20"
              : task.priority === "MEDIUM"
              ? "text-amber-500 bg-amber-500/10 border border-amber-500/20"
              : "text-zinc-500 bg-zinc-500/10 border border-zinc-500/20"
          }`}>
            {task.priority}
          </span>
        </div>
      </div>

      {/* Three dot context menu */}
      <div className="absolute top-2 right-2">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleMenu(activeMenuId === task.id ? null : task.id)
          }}
          className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-450 dark:text-zinc-400 transition-colors"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        <AnimatePresence>
          {activeMenuId === task.id && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => onToggleMenu(null)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute right-0 mt-1 w-44 bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 rounded-xl shadow-xl z-20 py-1.5 space-y-0.5"
              >
                <button
                  onClick={() => onOpenEdit(task)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                >
                  <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                  <span>Edit Tugas</span>
                </button>
                <button
                  onClick={() => {
                    onDuplicate(task.id)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-500" />
                  <span>Duplikasi</span>
                </button>
                <button
                  onClick={() => {
                    onAIBreakdown(task)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                >
                  <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                  <span>✨ Uraikan dengan AI</span>
                </button>
                <button
                  onClick={() => {
                    onConvertToProject(task)
                    onToggleMenu(null)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                >
                  <FolderKanban className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Jadikan Proyek</span>
                </button>
                <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
                <button
                  onClick={() => {
                    onDelete(task)
                    onToggleMenu(null)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left"
                >
                  <Trash2 className="w-3.5 h-3.5" />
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
