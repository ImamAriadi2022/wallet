"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, FolderKanban, Trash2, Edit2, Play, CircleSlash, CheckCircle } from "lucide-react"
import type { Project } from "@/types"

interface ProjectsTabProps {
  projects: Project[]
  onAddProject: (name: string, description: string, status: "PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD", progress: number) => Promise<void>
  onUpdateProjectProgress: (projectId: string, progress: number) => Promise<void>
  onDeleteProject: (projectId: string) => Promise<void>
}

export default function ProjectsTab({
  projects,
  onAddProject,
  onUpdateProjectProgress,
  onDeleteProject
}: ProjectsTabProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState("")
  const [newDesc, setNewDesc] = useState("")
  const [newStatus, setNewStatus] = useState<"PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD">("ACTIVE")
  const [newProgress, setNewProgress] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setSubmitting(true)
    await onAddProject(newName.trim(), newDesc.trim(), newStatus, newProgress)
    setNewName("")
    setNewDesc("")
    setNewStatus("ACTIVE")
    setNewProgress(0)
    setIsAdding(false)
    setSubmitting(false)
  }

  const statusColors = {
    PLANNING: "bg-blue-500/10 text-blue-400 border-blue-900/20",
    ACTIVE: "bg-emerald-500/10 text-emerald-400 border-emerald-900/20",
    COMPLETED: "bg-violet-500/10 text-violet-400 border-violet-900/20",
    ON_HOLD: "bg-amber-500/10 text-amber-400 border-amber-900/20",
    CANCELLED: "bg-red-500/10 text-red-400 border-red-900/20"
  }

  const statusLabels = {
    PLANNING: "Direncanakan",
    ACTIVE: "Aktif",
    COMPLETED: "Selesai",
    ON_HOLD: "Ditunda",
    CANCELLED: "Dibatalkan"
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
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">Proyek Kerja</h3>
          <p className="text-[10px] text-zinc-500 mt-0.5">Pantau dan kelola progress proyek besar</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-750 text-white px-3 py-2 rounded-xl text-xs font-black transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Proyek Baru</span>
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
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3.5 overflow-hidden text-white"
          >
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Nama Proyek</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Cth: Renovasi Rumah atau Peluncuran Web"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Deskripsi (Opsional)</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Deskripsi singkat mengenai proyek ini"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500 resize-none h-16"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 appearance-none"
                >
                  <option value="PLANNING">Direncanakan</option>
                  <option value="ACTIVE">Aktif</option>
                  <option value="COMPLETED">Selesai</option>
                  <option value="ON_HOLD">Ditunda</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Progress Awal ({newProgress}%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={newProgress}
                  onChange={(e) => setNewProgress(Number(e.target.value))}
                  className="w-full mt-2.5 h-1.5 rounded-lg bg-zinc-950 accent-violet-600 appearance-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-violet-600 disabled:opacity-50 text-white font-black text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-98 transition-transform"
            >
              {submitting ? "Menyimpan..." : "Simpan Proyek"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-3.5">
        {projects.length > 0 ? (
          projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-zinc-900/50 border border-zinc-800/85 rounded-2xl p-4.5 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/10 flex items-center justify-center shrink-0">
                    <FolderKanban className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-200 truncate">{proj.name}</p>
                    <span className={`inline-block text-[8px] font-black uppercase tracking-wider px-1.5 py-0.25 rounded border mt-1 ${statusColors[proj.status]}`}>
                      {statusLabels[proj.status]}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-3">
                  <button
                    onClick={() => onDeleteProject(proj.id)}
                    className="text-zinc-600 hover:text-red-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {proj.description && (
                <p className="text-[10px] text-zinc-550 font-semibold leading-relaxed">
                  {proj.description}
                </p>
              )}

              {/* Progress Slider (Interactive!) */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[9px] font-bold text-zinc-500">
                  <span>Progress Pengerjaan</span>
                  <span className="text-zinc-300 font-extrabold">{proj.progress}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={proj.progress}
                    onChange={(e) => onUpdateProjectProgress(proj.id, Number(e.target.value))}
                    className="flex-1 h-1.5 rounded-lg bg-zinc-950 accent-sky-400 appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-zinc-500 text-xs">Belum ada proyek kerja.</div>
        )}
      </div>
    </motion.div>
  )
}
