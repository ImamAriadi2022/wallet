"use client"

import { Edit2, Copy, Trash2, ListChecks } from "lucide-react"
import { Task } from "@/types"

interface TaskListProps {
  tasks: Task[]
  statuses: readonly string[]
  statusColors: Record<string, string>
  onStatusChange: (id: string, status: Task["status"], title: string) => void
  onOpenDetail?: (task: Task) => void
  onOpenEdit: (task: Task) => void
  onDuplicate: (id: string) => void
  onDelete: (task: Task) => void
  getProjectName: (projId?: string) => string
  getProjectColor: (projId?: string) => string
}

export default function TaskList({
  tasks,
  statuses,
  statusColors,
  onStatusChange,
  onOpenDetail,
  onOpenEdit,
  onDuplicate,
  onDelete,
  getProjectName,
  getProjectColor,
}: TaskListProps) {
  const formatDeadline = (dateStr: string) => {
    if (!dateStr) return "—"
    try {
      const date = new Date(dateStr)
      if (isNaN(date.getTime())) return dateStr
      return date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    } catch {
      return dateStr
    }
  }
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] shadow-[var(--shadow-card)] overflow-hidden">
      {tasks.length === 0 ? (
        <div className="py-12 px-6 text-center">
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">Tidak ada tugas yang sesuai.</p>
          <p className="text-[12px] text-[var(--text-tertiary)] mt-1">Ubah filter atau tambah tugas baru untuk memulai.</p>
        </div>
      ) : (
        <>
          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-[var(--border)]">
            {tasks.map((t) => {
              const checklist = t.checklist ?? []
              const doneItems = checklist.filter((c) => c.isDone).length
              return (
              <div
                key={t.id}
                onClick={() => onOpenDetail?.(t)}
                className="p-4 space-y-3 cursor-pointer hover:bg-[var(--surface-secondary)]/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--text-primary)]">{t.title}</p>
                    {t.description && (
                      <p className="text-[12px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">{t.description}</p>
                    )}
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full uppercase shrink-0 ${
                    t.priority === "HIGH"
                      ? "bg-[var(--danger)]/10 text-[var(--danger)]"
                      : t.priority === "MEDIUM"
                        ? "bg-[var(--warning)]/12 text-[var(--warning)]"
                        : "bg-[var(--surface-secondary)] text-[var(--text-secondary)]"
                  }`}>
                    {t.priority}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-tertiary)]" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={t.status}
                    onChange={(e) => onStatusChange(t.id, e.target.value as Task["status"], t.title)}
                    className={`text-[10px] font-semibold uppercase px-2 py-1 rounded-[6px] border focus:outline-none ${statusColors[t.status]}`}
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {checklist.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--surface-secondary)] border border-[var(--border)] text-[var(--text-secondary)] tabular-nums">
                      <ListChecks className="w-3 h-3" strokeWidth={1.75} />
                      {doneItems}/{checklist.length}
                    </span>
                  )}
                  <span className="tabular-nums">{formatDeadline(t.dueDate)}</span>
                  {t.projectId && (
                    <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: getProjectColor(t.projectId) }}
                      />
                      {getProjectName(t.projectId)}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-1 pt-1 border-t border-[var(--border)]" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => onOpenEdit(t)} className="p-2 text-[var(--info)] hover:bg-[var(--surface-secondary)] rounded-[8px]" title="Edit">
                    <Edit2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                  <button onClick={() => onDuplicate(t.id)} className="p-2 text-[var(--warning)] hover:bg-[var(--surface-secondary)] rounded-[8px]" title="Duplikasi">
                    <Copy className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                  <button onClick={() => onDelete(t)} className="p-2 text-[var(--danger)] hover:bg-[var(--surface-secondary)] rounded-[8px]" title="Hapus">
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
              )
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]/60 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  <th className="px-5 py-3.5 w-1/3">Tugas</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Prioritas</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Proyek</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-[13px]">
                {tasks.map((t) => {
                  const checklist = t.checklist ?? []
                  const doneItems = checklist.filter((c) => c.isDone).length
                  return (
                  <tr
                    key={t.id}
                    onClick={() => onOpenDetail?.(t)}
                    className="hover:bg-[var(--surface-secondary)]/50 text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{t.title}</p>
                        {t.description && (
                          <p className="text-[12px] text-[var(--text-secondary)] mt-0.5 line-clamp-1">{t.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          {checklist.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-secondary)] bg-[var(--surface-secondary)] px-1.5 py-0.5 rounded border border-[var(--border)] tabular-nums">
                              <ListChecks className="w-3 h-3 text-[var(--accent)]" strokeWidth={1.75} />
                              {doneItems}/{checklist.length}
                            </span>
                          )}
                          {t.labels.map((l) => (
                            <span
                              key={l.id}
                              className="text-[10px] font-medium text-[var(--text-secondary)] bg-[var(--surface-secondary)] px-1.5 py-0.5 rounded border border-[var(--border)]"
                            >
                              {l.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={t.status}
                        onChange={(e) => onStatusChange(t.id, e.target.value as Task["status"], t.title)}
                        className={`text-[10px] font-semibold uppercase px-2 py-1 rounded-[6px] border focus:outline-none ${statusColors[t.status]}`}
                      >
                        {statuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full uppercase ${
                        t.priority === "HIGH"
                          ? "bg-[var(--danger)]/10 text-[var(--danger)]"
                          : t.priority === "MEDIUM"
                            ? "bg-[var(--warning)]/12 text-[var(--warning)]"
                            : "bg-[var(--surface-secondary)] text-[var(--text-secondary)]"
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-secondary)] whitespace-nowrap tabular-nums">{formatDeadline(t.dueDate)}</td>
                    <td className="px-5 py-4 font-medium">
                      {t.projectId ? (
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getProjectColor(t.projectId) }}
                          />
                          <span>{getProjectName(t.projectId)}</span>
                        </div>
                      ) : (
                        <span className="text-[var(--text-tertiary)]">&mdash;</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => onOpenEdit(t)}
                          className="p-1.5 hover:bg-[var(--surface-secondary)] rounded-[8px] text-[var(--info)] transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          onClick={() => onDuplicate(t.id)}
                          className="p-1.5 hover:bg-[var(--surface-secondary)] rounded-[8px] text-[var(--warning)] transition-colors cursor-pointer"
                          title="Duplikasi"
                        >
                          <Copy className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          onClick={() => onDelete(t)}
                          className="p-1.5 hover:bg-[var(--surface-secondary)] rounded-[8px] text-[var(--danger)] transition-colors cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
