'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import {
  FolderKanban,
  Plus,
  X,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Send,
} from 'lucide-react'
import { Project } from '@/types'

const projectColors = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Green', value: '#10b981' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Pink', value: '#ec4899' },
] as const

const statuses = ['PLANNING', 'ACTIVE', 'COMPLETED', 'ON_HOLD'] as const

export default function ProjectsView() {
  const {
    projects,
    tasks,
    addProject,
    updateProjectProgress,
    updateTaskStatus,
    addActivityLog,
    addTask,
    logAIFeedback,
  } = useApp()

  console.log('[PROJECTS] Page mounted', { projectsCount: projects?.length, tasksCount: tasks?.length })

  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProgressId, setEditingProgressId] = useState<string | null>(null)
  const [tempProgress, setTempProgress] = useState<number>(0)
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null)

  // Form State
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newStatus, setNewStatus] = useState<Project['status']>('ACTIVE')
  const [newColor, setNewColor] = useState('#3b82f6')

  // AI Milestones Modal State
  const [showAIModal, setShowAIModal] = useState<Project | null>(null)
  const [aiOriginalMilestones, setAiOriginalMilestones] = useState<string[]>([])
  const [aiMilestone1, setAiMilestone1] = useState('')
  const [aiMilestone2, setAiMilestone2] = useState('')
  const [aiMilestone3, setAiMilestone3] = useState('')
  const [aiRevisionReason, setAiRevisionReason] = useState('')

  // Trigger AI Milestones simulation
  const handleTriggerAIMilestones = (project: Project) => {
    const defaultMilestones = [
      `Tahap 1: Inisiasi Proyek - Analisis kebutuhan, ruang lingkup, dan arsitektur untuk "${project.name}"`,
      `Tahap 2: Fase Pengembangan - Implementasi fitur-fitur inti, integrasi komponen utama, dan pengujian internal`,
      `Tahap 3: Review & Peluncuran - Pengujian akhir pengguna, optimasi performa, dan rilis versi publik "${project.name}"`
    ]
    setAiOriginalMilestones(defaultMilestones)
    setAiMilestone1(defaultMilestones[0])
    setAiMilestone2(defaultMilestones[1])
    setAiMilestone3(defaultMilestones[2])
    setAiRevisionReason('')
    setShowAIModal(project)
  }

  // Save AI Milestones
  const handleSaveAIMilestones = () => {
    if (!showAIModal) return

    const selectedMilestones = [aiMilestone1, aiMilestone2, aiMilestone3].filter(Boolean)
    
    selectedMilestones.forEach((m, idx) => {
      addTask({
        id: `tsk-ai-ms-${Date.now()}-${idx}`,
        title: m,
        description: `Milestone hasil rekomendasi AI untuk proyek '${showAIModal.name}'.`,
        priority: "MEDIUM",
        status: "TODO",
        dueDate: new Date().toISOString().split("T")[0],
        labels: [{ id: 'milestone', name: 'Milestone', color: '#8b5cf6' }],
        projectId: showAIModal.id,
      })
    })

    logAIFeedback("project_milestones", aiOriginalMilestones, {
      milestones: selectedMilestones,
      revisionReason: aiRevisionReason || "Menyelaraskan tahapan proyek strategis"
    })

    addActivityLog({
      id: `act-ai-ms-${Date.now()}`,
      type: "PROJECT",
      title: "Milestone AI Proyek Dibuat",
      description: `Menambahkan ${selectedMilestones.length} milestone rekomendasi AI ke proyek '${showAIModal.name}'.`,
      timestamp: new Date().toISOString()
    })

    alert(`${selectedMilestones.length} Milestone proyek berhasil dibuat sebagai tugas terhubung!`)
    setShowAIModal(null)
  }

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return

    const createdProj: Project = {
      id: `prj-${Date.now()}`,
      name: newName,
      description: newDesc,
      progress: 0,
      status: newStatus,
      color: newColor,
    }

    addProject(createdProj)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'PROJECT',
      title: 'Proyek Baru Dibuat',
      description: `Membuat proyek '${newName}' dengan status ${newStatus}.`,
      timestamp: new Date().toISOString(),
    })

    setNewName('')
    setNewDesc('')
    setNewStatus('ACTIVE')
    setNewColor('#3b82f6')
    setShowAddModal(false)
  }

  const handleSaveProgress = (id: string, title: string) => {
    updateProjectProgress(id, tempProgress)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'PROJECT',
      title: 'Progress Proyek Diperbarui',
      description: `Mengubah kemajuan proyek '${title}' menjadi ${tempProgress}%.`,
      timestamp: new Date().toISOString(),
    })

    setEditingProgressId(null)
  }

  const handleTaskToggle = (taskId: string, currentStatus: string, title: string) => {
    const nextStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE'
    updateTaskStatus(taskId, nextStatus)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'TASK',
      title: nextStatus === 'DONE' ? 'Tugas Selesai' : 'Tugas Diaktifkan',
      description: `${
        nextStatus === 'DONE' ? 'Menyelesaikan' : 'Membuka kembali'
      } tugas '${title}'.`,
      timestamp: new Date().toISOString(),
    })
  }

  const getProjectTasks = (projId: string) => {
    return tasks.filter((t) => t.projectId === projId)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: 'spring' as const, stiffness: 100 } },
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* HEADER */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <FolderKanban className="w-8 h-8 text-violet-500" />
            Projects
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Pantau kemajuan proyek, visualisasikan tugas-tugas terkait, dan atur produktivitas Anda.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 nx-btn-primary nx-btn-primary-glow text-white px-4 py-2 rounded-xl text-xs font-extrabold active:scale-95 transition-all w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Proyek</span>
        </button>
      </motion.div>

      {/* PROJECTS LIST GRID */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Projects list', { count: projects.length }); return null })()}
        {projects.map((p, idx) => {
          if (typeof console !== 'undefined') console.log('[RENDER] Project', { index: idx, id: p?.id, name: p?.name, status: p?.status, progress: p?.progress })
          const projTasks = getProjectTasks(p?.id || '')
          const completedProjTasks = projTasks.filter((t) => t.status === 'DONE')
          const isExpanded = expandedProjectId === p?.id

          return (
            <div
              key={p.id}
              className="glass-card rounded-3xl p-6 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span
                      className="text-[8px] font-black px-2 py-0.5 rounded-full uppercase"
                      style={{
                        backgroundColor: `${p.color}15`,
                        color: p.color,
                        border: `1px solid ${p.color}30`,
                      }}
                    >
                      {p.status}
                    </span>
                    <h3 className="text-base font-black text-zinc-900 dark:text-white mt-1.5">
                      {p.name}
                    </h3>
                  </div>
                  <div
                    className="w-4 h-4 rounded-full border shadow-inner"
                    style={{ backgroundColor: p.color }}
                  />
                </div>

                {/* Description */}
                <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed">
                  {p.description}
                </p>

                {/* Progress Bar & Editor */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-zinc-555 dark:text-zinc-500">Progress</span>
                    {editingProgressId === p.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={tempProgress}
                          onChange={(e) => setTempProgress(Number(e.target.value))}
                          className="w-12 text-center text-xs font-bold bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded p-1"
                        />
                        <button
                          onClick={() => handleSaveProgress(p.id, p.name)}
                          className="text-[10px] font-bold bg-violet-600 text-white px-2 py-1 rounded"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingProgressId(p.id)
                          setTempProgress(p.progress)
                        }}
                        className="font-black hover:text-violet-600 dark:hover:text-violet-400 hover:underline"
                        title="Klik untuk ubah progress"
                      >
                        {p.progress}%
                      </button>
                    )}
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${p.progress}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                  </div>
                </div>
              </div>

              {/* Tasks Connections */}
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 w-full">
                  <button
                    onClick={() => setExpandedProjectId(isExpanded ? null : p.id)}
                    className="flex items-center justify-between text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:hover:text-zinc-250 transition-colors flex-1"
                  >
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400" />
                      <span>
                        Tugas Terhubung ({completedProjTasks.length}/{projTasks.length})
                      </span>
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 ml-1" />
                    ) : (
                      <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </button>

                  <button
                    onClick={() => handleTriggerAIMilestones(p)}
                    className="flex items-center gap-1 text-[9px] font-black uppercase text-violet-650 hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300 transition-colors py-1 px-2 rounded-lg bg-violet-50 dark:bg-violet-950/20 border border-violet-100/40 dark:border-violet-900/10 cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3 h-3 text-violet-500 animate-pulse" />
                    <span>✨ Milestones AI</span>
                  </button>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="space-y-2 overflow-hidden"
                    >
                      {projTasks.length > 0 ? (
                        projTasks.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-start gap-2.5 bg-zinc-50/50 dark:bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800/40 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/60 transition-all text-xs"
                          >
                            <button
                              onClick={() => handleTaskToggle(t.id, t.status, t.title)}
                              className="text-zinc-400 hover:text-violet-500 dark:hover:text-violet-400 mt-0.5 transition-colors"
                            >
                              {t.status === 'DONE' ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Circle className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <div className="flex-1">
                              <p
                                className={`font-semibold ${
                                  t.status === 'DONE'
                                    ? 'line-through text-zinc-400 dark:text-zinc-500'
                                    : 'text-zinc-850 dark:text-zinc-250'
                                }`}
                              >
                                {t.title}
                              </p>
                              <span
                                className={`text-[7px] font-black uppercase px-1 rounded-sm ${
                                  t.priority === 'HIGH'
                                    ? 'bg-red-50 text-red-500'
                                    : t.priority === 'MEDIUM'
                                      ? 'bg-amber-50 text-amber-500'
                                      : 'bg-zinc-100 text-zinc-500'
                                }`}
                              >
                                {t.priority}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-[10px] text-zinc-400 text-center py-2">
                          Belum ada tugas terhubung. Tambah tugas di halaman Tasks.
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )
        })}
      </motion.div>

      {/* ADD PROJECT MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-black text-zinc-950 dark:text-white mb-4">
                Buat Proyek Baru
              </h3>

              <form onSubmit={handleAddProject} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Nama Proyek
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Contoh: ParkFinder"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Deskripsi Proyek
                  </label>
                  <textarea
                    required
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Jelaskan tujuan atau visi proyek ini..."
                    rows={3}
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Status Awal
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as Project['status'])}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white font-medium"
                    >
                      {statuses.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Warna Kartu
                    </label>
                    <div className="flex gap-2.5 items-center h-9">
                      {projectColors.map((col) => (
                        <button
                          key={col.value}
                          type="button"
                          onClick={() => setNewColor(col.value)}
                          className={`w-6 h-6 rounded-full border shadow-inner transition-transform active:scale-90 ${
                            newColor === col.value ? 'scale-110 ring-2 ring-violet-500/50' : ''
                          }`}
                          style={{ backgroundColor: col.value }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 nx-btn-primary nx-btn-primary-glow text-white rounded-xl text-xs font-extrabold transition-colors"
                  >
                    Simpan Proyek
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI MILESTONES GENERATOR MODAL */}
      <AnimatePresence>
        {showAIModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-violet-500 animate-bounce" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    NEXAI Milestones Proyek
                  </h3>
                </div>
                <button
                  onClick={() => setShowAIModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-655 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-semibold">
                <span className="text-[10px] font-black uppercase text-zinc-405 tracking-wider">Milestones AI Proyek (Dapat Diedit):</span>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 1</label>
                    <input
                      type="text"
                      value={aiMilestone1}
                      onChange={(e) => setAiMilestone1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 2</label>
                    <input
                      type="text"
                      value={aiMilestone2}
                      onChange={(e) => setAiMilestone2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-zinc-400">Milestone 3</label>
                    <input
                      type="text"
                      value={aiMilestone3}
                      onChange={(e) => setAiMilestone3(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 text-xs font-bold text-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="block text-[10px] uppercase font-black tracking-wider text-zinc-450 dark:text-zinc-500">
                    Mengapa Anda Merevisi Rencana Milestone Ini? (Untuk AI Learning)
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: Saya ingin menyesuaikan cakupan teknis proyek..."
                    value={aiRevisionReason}
                    onChange={(e) => setAiRevisionReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-xs font-semibold placeholder-zinc-450 focus:outline-none dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3 text-xs">
                <button
                  onClick={() => setShowAIModal(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveAIMilestones}
                  className="flex-1 py-2.5 nx-btn-primary-solid text-white rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Simpan Milestones &amp; Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
