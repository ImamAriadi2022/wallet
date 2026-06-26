"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { Task, Project } from "@/types"

interface TaskFormValues {
  title: string
  description: string
  priority: Task["priority"]
  status: Task["status"]
  dueDate: string
  labels: string
  projectId: string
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
  const [status, setStatus] = useState<Task["status"]>("Todo")
  const [dueDate, setDueDate] = useState("")
  const [labels, setLabels] = useState("")
  const [projectId, setProjectId] = useState("")

  useEffect(() => {
    if (isOpen && initialValues) {
      setTitle(initialValues.title ?? "")
      setDescription(initialValues.description ?? "")
      setPriority(initialValues.priority ?? "MEDIUM")
      setStatus(initialValues.status ?? "Todo")
      setDueDate(initialValues.dueDate ?? "")
      setLabels(initialValues.labels ?? "")
      setProjectId(initialValues.projectId ?? "")
    } else if (!isOpen) {
      setTitle("")
      setDescription("")
      setPriority("MEDIUM")
      setStatus("Todo")
      setDueDate("")
      setLabels("")
      setProjectId("")
    }
  }, [isOpen, initialValues])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({ title, description, priority, status, dueDate, labels, projectId })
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
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-zinc-450 hover:text-zinc-650 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-black text-zinc-950 dark:text-white mb-4">
              {titleText}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-550 mb-1">
                  Judul Tugas
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Desain landing page"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                  Deskripsi
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Deskripsi detail tugas..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Task["priority"])}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    {priorities.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    {mode === "add" ? "Status Awal" : "Status Tugas"}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Task["status"])}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    Batas Waktu (Due Date)
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    Hubungkan ke Proyek
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none font-bold"
                  >
                    <option value="">Tidak ada proyek</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                  Label (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={labels}
                  onChange={(e) => setLabels(e.target.value)}
                  placeholder="Contoh: UI, Frontend, Penting"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 nx-btn-primary nx-btn-primary-glow text-white rounded-xl font-extrabold transition-all"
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
