"use client"

import { Sparkles, Edit2, Copy, Trash2 } from "lucide-react"
import { Task } from "@/types"
import TaskEmptyState from "./TaskEmptyState"

interface TaskListProps {
  tasks: Task[]
  statuses: readonly string[]
  statusColors: Record<string, string>
  onStatusChange: (id: string, status: Task["status"], title: string) => void
  onOpenEdit: (task: Task) => void
  onDuplicate: (id: string) => void
  onAIBreakdown: (task: Task) => void
  onDelete: (task: Task) => void
  getProjectName: (projId?: string) => string
  getProjectColor: (projId?: string) => string
}

export default function TaskList({
  tasks,
  statuses,
  statusColors,
  onStatusChange,
  onOpenEdit,
  onDuplicate,
  onAIBreakdown,
  onDelete,
  getProjectName,
  getProjectColor,
}: TaskListProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-850 bg-zinc-50/50 dark:bg-zinc-950/20 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              <th className="px-5 py-4 w-1/3">Tugas</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Prioritas</th>
              <th className="px-5 py-4">Deadline</th>
              <th className="px-5 py-4">Proyek</th>
              <th className="px-5 py-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-xs">
            {tasks.map((t) => (
              <tr
                key={t.id}
                className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/40 text-zinc-700 dark:text-zinc-350 transition-colors"
              >
                <td className="px-5 py-4">
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">{t.title}</p>
                    <p className="text-[10px] text-zinc-450 mt-0.5 font-semibold">{t.description}</p>
                    {t.labels.length > 0 && (
                      <div className="flex items-center gap-1 mt-1.5">
                        {t.labels.map((l) => (
                          <span
                            key={l.id}
                            className="text-[8px] font-black text-zinc-550 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-200/10"
                          >
                            {l.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <select
                    value={t.status}
                    onChange={(e) => onStatusChange(t.id, e.target.value as Task["status"], t.title)}
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border focus:outline-none ${statusColors[t.status]}`}
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-4">
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase ${
                    t.priority === "HIGH"
                      ? "bg-red-500/10 border border-red-500/20 text-red-500"
                      : t.priority === "MEDIUM"
                      ? "bg-amber-500/10 border border-amber-500/20 text-amber-500"
                      : "bg-zinc-500/10 border border-zinc-500/20 text-zinc-550 dark:text-zinc-400"
                  }`}>
                    {t.priority}
                  </span>
                </td>
                <td className="px-5 py-4 text-zinc-550 dark:text-zinc-450 font-semibold">{t.dueDate}</td>
                <td className="px-5 py-4 font-semibold">
                  {t.projectId ? (
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: getProjectColor(t.projectId) }}
                      />
                      <span>{getProjectName(t.projectId)}</span>
                    </div>
                  ) : (
                    <span className="text-zinc-400 font-bold">&mdash;</span>
                  )}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => onAIBreakdown(t)}
                      className="p-1.5 hover:text-violet-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                      title="✨ Uraikan dengan AI"
                    >
                      <Sparkles className="w-4 h-4 text-violet-500" />
                    </button>
                    <button
                      onClick={() => onOpenEdit(t)}
                      className="p-1.5 hover:text-blue-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4 text-blue-500" />
                    </button>
                    <button
                      onClick={() => onDuplicate(t.id)}
                      className="p-1.5 hover:text-amber-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                      title="Duplikasi"
                    >
                      <Copy className="w-4 h-4 text-amber-500" />
                    </button>
                    <button
                      onClick={() => onDelete(t)}
                      className="p-1.5 hover:text-red-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <TaskEmptyState type="list" />
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
