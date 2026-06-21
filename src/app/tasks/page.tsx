'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import {
  ListTodo,
  KanbanSquare,
  Plus,
  X,
  Search,
  Calendar,
  FolderDot,
  CheckCircle2,
  Trash2,
  Filter,
} from 'lucide-react'
import { Task } from '@/types'

const priorities = ['HIGH', 'MEDIUM', 'LOW'] as const
const statuses = ['Backlog', 'Todo', 'In Progress', 'Review', 'Done'] as const

const statusColors: Record<Task['status'], string> = {
  Backlog: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700',
  Todo: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30',
  'In Progress':
    'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
  Review:
    'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/30',
  Done: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
}

export default function TasksPage() {
  const { tasks, projects, addTask, updateTaskStatus, deleteTask, addActivityLog } = useApp()

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board')
  const [showAddModal, setShowAddModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterPriority, setFilterPriority] = useState<string>('ALL')
  const [filterProject, setFilterProject] = useState<string>('ALL')

  // Form State
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newPriority, setNewPriority] = useState<Task['priority']>('MEDIUM')
  const [newStatus, setNewStatus] = useState<Task['status']>('Todo')
  const [newDueDate, setNewDueDate] = useState('')
  const [newLabels, setNewLabels] = useState('')
  const [newProjId, setNewProjId] = useState('')

  // Filters logic
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = filterPriority === 'ALL' || t.priority === filterPriority
    const matchesProject =
      filterProject === 'ALL' ||
      (filterProject === 'NONE' ? !t.projectId : t.projectId === filterProject)

    return matchesSearch && matchesPriority && matchesProject
  })

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    const labelArray = newLabels
      .split(',')
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    const createdTask: Task = {
      id: `tsk-${Date.now()}`,
      title: newTitle,
      description: newDesc,
      priority: newPriority,
      status: newStatus,
      dueDate: newDueDate || new Date().toISOString().split('T')[0],
      labels: labelArray,
      projectId: newProjId || undefined,
    }

    addTask(createdTask)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'TASK',
      title: 'Tugas Baru Dibuat',
      description: `Membuat tugas '${newTitle}' dengan prioritas ${newPriority}.`,
      timestamp: new Date().toISOString(),
    })

    // Reset Form
    setNewTitle('')
    setNewDesc('')
    setNewPriority('MEDIUM')
    setNewStatus('Todo')
    setNewDueDate('')
    setNewLabels('')
    setNewProjId('')
    setShowAddModal(false)
  }

  const handleDeleteTask = (id: string, title: string) => {
    deleteTask(id)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'TASK',
      title: 'Tugas Dihapus',
      description: `Menghapus tugas '${title}'.`,
      timestamp: new Date().toISOString(),
    })
  }

  const handleStatusChange = (id: string, nextStatus: Task['status'], title: string) => {
    updateTaskStatus(id, nextStatus)

    addActivityLog({
      id: `act-${Date.now()}`,
      type: 'TASK',
      title: 'Status Tugas Diperbarui',
      description: `Mengubah status tugas '${title}' menjadi ${nextStatus}.`,
      timestamp: new Date().toISOString(),
    })
  }

  const getProjectName = (projId?: string) => {
    if (!projId) return ''
    return projects.find((p) => p.id === projId)?.title || ''
  }

  const getProjectColor = (projId?: string) => {
    if (!projId) return ''
    return projects.find((p) => p.id === projId)?.color || '#7c3aed'
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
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
            <ListTodo className="w-8 h-8 text-violet-500" />
            Tasks Board & List
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Kelola tugas harian Anda, kelola alur kerja Kanban, dan hubungkan dengan proyek.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggler */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/80">
            <button
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'board'
                  ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <KanbanSquare className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-violet-600 dark:text-violet-400 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <ListTodo className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/10 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Task</span>
          </button>
        </div>
      </motion.div>

      {/* SEARCH AND FILTERS */}
      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-4 border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm flex flex-col md:flex-row gap-3 items-center"
      >
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Cari tugas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80 focus:border-violet-500 focus:outline-none dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Priority filter */}
          <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="text-xs bg-transparent focus:outline-none dark:text-white w-full sm:w-auto font-medium"
            >
              <option value="ALL">Semua Prioritas</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Project filter */}
          <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800/80 w-full sm:w-auto">
            <FolderDot className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filterProject}
              onChange={(e) => setFilterProject(e.target.value)}
              className="text-xs bg-transparent focus:outline-none dark:text-white w-full sm:w-auto font-medium"
            >
              <option value="ALL">Semua Proyek</option>
              <option value="NONE">Tanpa Proyek</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* CONTENT */}
      {viewMode === 'board' ? (
        /* KANBAN BOARD VIEW */
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start"
        >
          {statuses.map((status) => {
            const statusTasks = filteredTasks.filter((t) => t.status === status)

            return (
              <div
                key={status}
                className="bg-zinc-100/50 dark:bg-zinc-950/30 p-3 rounded-2xl border border-zinc-200/40 dark:border-zinc-800/60 min-h-[500px] flex flex-col space-y-3"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${statusColors[status]}`}
                    >
                      {status}
                    </span>
                    <span className="text-[10px] font-extrabold text-zinc-400">
                      {statusTasks.length}
                    </span>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[700px] pr-0.5 no-scrollbar">
                  {statusTasks.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/50 dark:border-zinc-800/70 shadow-sm hover:shadow-md transition-all space-y-3 group relative"
                    >
                      {/* Project indicator */}
                      {t.projectId && (
                        <div className="flex items-center gap-1">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getProjectColor(t.projectId) }}
                          />
                          <span className="text-[9px] font-bold text-zinc-500">
                            {getProjectName(t.projectId)}
                          </span>
                        </div>
                      )}

                      <div>
                        <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1 leading-snug">
                          {t.title}
                        </h4>
                        <p className="text-[10px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {t.description}
                        </p>
                      </div>

                      {/* Labels */}
                      {t.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {t.labels.map((l) => (
                            <span
                              key={l}
                              className="text-[8px] font-bold text-zinc-500 bg-zinc-100 dark:bg-zinc-850 px-1.5 py-0.5 rounded"
                            >
                              {l}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-1.5 text-[9px] text-zinc-400">
                          <Calendar className="w-3 h-3 text-zinc-400" />
                          <span>{t.dueDate}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          {t.priority === 'HIGH' && (
                            <span className="text-[8px] font-bold text-red-600 bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded">
                              H
                            </span>
                          )}
                          {t.priority === 'MEDIUM' && (
                            <span className="text-[8px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-1.5 py-0.5 rounded">
                              M
                            </span>
                          )}
                          {t.priority === 'LOW' && (
                            <span className="text-[8px] font-bold text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                              L
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quick Status Control (Hidden by default, visible on hover) */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white/90 dark:bg-zinc-900/90 backdrop-blur px-1 py-0.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800">
                        {status !== 'Done' && (
                          <button
                            onClick={() => handleStatusChange(t.id, 'Done', t.title)}
                            className="p-1 hover:text-emerald-500 rounded text-zinc-400"
                            title="Tandai Selesai"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                          </button>
                        )}
                        {status === 'Backlog' && (
                          <button
                            onClick={() => handleStatusChange(t.id, 'Todo', t.title)}
                            className="text-[9px] font-bold px-1.5 py-0.5 hover:text-blue-500 rounded text-zinc-400"
                            title="Kirim ke Todo"
                          >
                            Todo
                          </button>
                        )}
                        {status === 'Todo' && (
                          <button
                            onClick={() => handleStatusChange(t.id, 'In Progress', t.title)}
                            className="text-[9px] font-bold px-1.5 py-0.5 hover:text-amber-500 rounded text-zinc-400"
                            title="Mulai Pengerjaan"
                          >
                            Work
                          </button>
                        )}
                        {status === 'In Progress' && (
                          <button
                            onClick={() => handleStatusChange(t.id, 'Review', t.title)}
                            className="text-[9px] font-bold px-1.5 py-0.5 hover:text-purple-500 rounded text-zinc-400"
                            title="Kirim ke Review"
                          >
                            Review
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteTask(t.id, t.title)}
                          className="p-1 hover:text-red-500 rounded text-zinc-400"
                          title="Hapus"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {statusTasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-zinc-400/60 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                      <p className="text-[10px]">Kosong</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </motion.div>
      ) : (
        /* LIST VIEW */
        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl border border-zinc-200/50 dark:border-zinc-800/80 shadow-sm overflow-hidden"
        >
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
                {filteredTasks.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 text-zinc-700 dark:text-zinc-300 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-bold text-zinc-800 dark:text-zinc-200">{t.title}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{t.description}</p>
                        {t.labels.length > 0 && (
                          <div className="flex items-center gap-1 mt-1.5">
                            {t.labels.map((l) => (
                              <span
                                key={l}
                                className="text-[8px] font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1 py-0.2 rounded"
                              >
                                {l}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={t.status}
                        onChange={(e) =>
                          handleStatusChange(t.id, e.target.value as Task['status'], t.title)
                        }
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border focus:outline-none ${
                          statusColors[t.status]
                        }`}
                      >
                        {statuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${
                          t.priority === 'HIGH'
                            ? 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400'
                            : t.priority === 'MEDIUM'
                              ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-500">{t.dueDate}</td>
                    <td className="px-5 py-4">
                      {t.projectId ? (
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getProjectColor(t.projectId) }}
                          />
                          <span className="font-bold">{getProjectName(t.projectId)}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-450 dark:text-zinc-550">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDeleteTask(t.id, t.title)}
                        className="p-1.5 hover:text-red-500 rounded text-zinc-400 transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-zinc-400">
                      Tidak ada tugas yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* ADD TASK MODAL */}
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
                Tambah Tugas Baru
              </h3>

              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Judul Tugas
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Contoh: Setup Prisma Schema"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Deskripsi tugas secara rinci..."
                    rows={3}
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Prioritas
                    </label>
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as Task['priority'])}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white font-medium"
                    >
                      {priorities.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as Task['status'])}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white font-medium"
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
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Batas Waktu (Due Date)
                    </label>
                    <input
                      type="date"
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      Hubungkan ke Proyek
                    </label>
                    <select
                      value={newProjId}
                      onChange={(e) => setNewProjId(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white font-medium"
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
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Label (Pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={newLabels}
                    onChange={(e) => setNewLabels(e.target.value)}
                    placeholder="Contoh: Frontend, UI, PWA"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/60 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
                  />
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
                    className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl text-xs font-extrabold hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-violet-500/10 transition-colors"
                  >
                    Simpan Tugas
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
