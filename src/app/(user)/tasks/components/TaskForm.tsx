"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Trash2, CheckSquare, Square, ListChecks } from "lucide-react"
import { Task, Project } from "@/types"

interface ChecklistDraftItem {
  id: string
  title: string
  isDone: boolean
}

interface TaskFormValues {
  title: string
  description: string
  priority: Task["priority"]
  status: Task["status"]
  dueDate: string
  labels: string
  projectId: string
  checklist: ChecklistDraftItem[]
}

interface TaskFormProps {
  isOpen: boolean
  mode: "add" | "edit"
  onClose: () => void
  onSubmit: (values: TaskFormValues) => void
  initialValues?: Partial<TaskFormValues>
  projects: Project[]
  priorities: readonly string[]
  statuses: readonly string[]
}

export default function TaskForm({
  isOpen,
  mode,
  onClose,
  onSubmit,
  initialValues,
  projects,
  priorities,
  statuses,
}: TaskFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<Task["priority"]>("MEDIUM")
  const [status, setStatus] = useState<Task["status"]>("TODO")
  const [dueDate, setDueDate] = useState("")
  const [labels, setLabels] = useState("")
  const [projectId, setProjectId] = useState("")
  const [checklist, setChecklist] = useState<ChecklistDraftItem[]>([])
  const [newChecklistText, setNewChecklistText] = useState("")

  useEffect(() => {
    if (isOpen && initialValues) {
      setTitle(initialValues.title ?? "")
      setDescription(initialValues.description ?? "")
      setPriority(initialValues.priority ?? "MEDIUM")
      setStatus(initialValues.status ?? "TODO")
      setDueDate(initialValues.dueDate ? initialValues.dueDate.split("T")[0] : "")
      setLabels(initialValues.labels ?? "")
      setProjectId(initialValues.projectId ?? "")
      setChecklist(initialValues.checklist ?? [])
      setNewChecklistText("")
    } else if (!isOpen) {
      setTitle("")
      setDescription("")
      setPriority("MEDIUM")
      setStatus("TODO")
      setDueDate("")
      setLabels("")
      setProjectId("")
      setChecklist([])
      setNewChecklistText("")
    }
  }, [isOpen, initialValues])

  const handleAddChecklistItem = () => {
    const trimmed = newChecklistText.trim()
    if (!trimmed) return
    setChecklist((prev) => [
      ...prev,
      { id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, title: trimmed, isDone: false },
    ])
    setNewChecklistText("")
  }

  const handleToggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isDone: !item.isDone } : item))
    )
  }

  const handleRemoveChecklistItem = (id: string) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const pendingTrimmed = newChecklistText.trim()
    const finalChecklist = pendingTrimmed
      ? [...checklist, { id: `draft-${Date.now()}`, title: pendingTrimmed, isDone: false }]
      : checklist
    onSubmit({ title, description, priority, status, dueDate, labels, projectId, checklist: finalChecklist })
  }

  const titleText = mode === "add" ? "Tambah Tugas Baru" : "Edit Rincian Tugas"
  const submitText = mode === "add" ? "Simpan Tugas" : "Simpan Perubahan"

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            className="relative bg-[var(--surface-elevated)] border border-[var(--border)] rounded-[18px] w-full max-w-lg max-h-[90vh] flex flex-col shadow-[var(--shadow-modal)] z-10 overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h3 className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
                {titleText}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Judul Tugas
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Desain landing page"
                  className="nx-input"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Deskripsi detail tugas..."
                  rows={2}
                  className="nx-textarea resize-none"
                />
              </div>

              {/* Checklist / Sub-task Builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.75} />
                    Checklist / Sub-tugas
                  </label>
                  {checklist.length > 0 && (
                    <span className="text-[11px] font-medium text-[var(--text-tertiary)] tabular-nums">
                      {checklist.filter((c) => c.isDone).length}/{checklist.length} selesai
                    </span>
                  )}
                </div>

                {checklist.length > 0 && (
                  <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-secondary)]/50 divide-y divide-[var(--border)] max-h-36 overflow-y-auto">
                    {checklist.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 px-3 py-2">
                        <button
                          type="button"
                          onClick={() => handleToggleChecklistItem(item.id)}
                          className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          {item.isDone ? (
                            <CheckSquare className="w-4 h-4 text-[var(--accent)] shrink-0" strokeWidth={1.75} />
                          ) : (
                            <Square className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" strokeWidth={1.75} />
                          )}
                          <span className={`text-[13px] truncate ${item.isDone ? "line-through text-[var(--text-tertiary)]" : "text-[var(--text-primary)]"}`}>
                            {item.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveChecklistItem(item.id)}
                          className="p-1 rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--danger)] transition-colors cursor-pointer shrink-0"
                          aria-label={`Hapus ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddChecklistItem()
                      }
                    }}
                    placeholder="Tambah item kecil (tekan Enter)..."
                    className="nx-input flex-1 py-2 text-[13px]"
                  />
                  <button
                    type="button"
                    onClick={handleAddChecklistItem}
                    disabled={!newChecklistText.trim()}
                    className="nx-button-secondary px-3 py-2 text-[13px] shrink-0"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Task["priority"])}
                    className="nx-select"
                  >
                    {priorities.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                    {mode === "add" ? "Status Awal" : "Status Tugas"}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Task["status"])}
                    className="nx-select"
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                    Batas Waktu (Due Date)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="nx-input"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                    Hubungkan ke Proyek
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="nx-select"
                  >
                    <option value="">Tidak ada proyek</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Label (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={labels}
                  onChange={(e) => setLabels(e.target.value)}
                  placeholder="Contoh: UI, Frontend, Penting"
                  className="nx-input"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="nx-button-secondary px-4 py-2 text-[13px]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="nx-button-primary px-5 py-2 text-[13px]"
                >
                  {submitText}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
