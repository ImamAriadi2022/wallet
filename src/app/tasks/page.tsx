"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import {
  ListTodo, KanbanSquare, Plus, X, Search, Calendar, FolderDot,
  CheckCircle2, Trash2, Filter, MoreVertical, Copy, FolderKanban,
  Sparkles, Edit2, AlertTriangle, Check, Send
} from "lucide-react"
import { Task } from "@/types"

const priorities = ["HIGH", "MEDIUM", "LOW"] as const
const statuses = ["Backlog", "Todo", "In Progress", "Review", "Done"] as const

const statusColors: Record<Task["status"], string> = {
  Backlog: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700",
  Todo: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30",
  "In Progress":
    "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30",
  Review:
    "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/30",
  Done: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30",
}

export default function TasksPage() {
  const { 
    tasks, projects, addTask, updateTask, updateTaskStatus, 
    deleteTask, duplicateTask, convertTaskToProject, logAIFeedback, addActivityLog
  } = useApp()

  const [viewMode, setViewMode] = useState<"board" | "list">("board")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState<Task | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Task | null>(null)
  const [showConvertConfirm, setShowConvertConfirm] = useState<Task | null>(null)
  
  // AI Breakdown states
  const [showAIModal, setShowAIModal] = useState<Task | null>(null)
  const [aiOriginalOutput, setAiOriginalOutput] = useState<string>("")
  const [aiUserRevision, setAiUserRevision] = useState<string>("")
  const [aiFeedbackReason, setAiFeedbackReason] = useState<string>("")

  const [activeTaskMenu, setActiveTaskMenu] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("ALL")
  const [filterProject, setFilterProject] = useState<string>("ALL")

  // Add Form States
  const [newTitle, setNewTitle] = useState("")
  const [newDesc, setNewDesc] = useState("")
  const [newPriority, setNewPriority] = useState<Task["priority"]>("MEDIUM")
  const [newStatus, setNewStatus] = useState<Task["status"]>("Todo")
  const [newDueDate, setNewDueDate] = useState("")
  const [newLabels, setNewLabels] = useState("")
  const [newProjId, setNewProjId] = useState("")

  // Edit Form States
  const [editTitle, setEditTitle] = useState("")
  const [editDesc, setEditDesc] = useState("")
  const [editPriority, setEditPriority] = useState<Task["priority"]>("MEDIUM")
  const [editStatus, setEditStatus] = useState<Task["status"]>("Todo")
  const [editDueDate, setEditDueDate] = useState("")
  const [editLabels, setEditLabels] = useState("")
  const [editProjId, setEditProjId] = useState("")

  // Filters logic
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = filterPriority === "ALL" || t.priority === filterPriority
    const matchesProject =
      filterProject === "ALL" ||
      (filterProject === "NONE" ? !t.projectId : t.projectId === filterProject)

    return matchesSearch && matchesPriority && matchesProject
  })

  // Open Edit Form
  const openEditModal = (task: Task) => {
    setShowEditModal(task)
    setEditTitle(task.title)
    setEditDesc(task.description)
    setEditPriority(task.priority)
    setEditStatus(task.status)
    setEditDueDate(task.dueDate)
    setEditLabels(task.labels.join(", "))
    setEditProjId(task.projectId || "")
    setActiveTaskMenu(null)
  }

  // Handle Add Submit
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    const labelArray = newLabels
      .split(",")
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    addTask({
      id: `tsk-${Date.now()}`,
      title: newTitle,
      description: newDesc,
      priority: newPriority,
      status: newStatus,
      dueDate: newDueDate || new Date().toISOString().split("T")[0],
      labels: labelArray,
      projectId: newProjId || undefined,
    })

    setNewTitle("")
    setNewDesc("")
    setNewPriority("MEDIUM")
    setNewStatus("Todo")
    setNewDueDate("")
    setNewLabels("")
    setNewProjId("")
    setShowAddModal(false)
  }

  // Handle Edit Submit
  const handleEditTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!showEditModal || !editTitle.trim()) return

    const labelArray = editLabels
      .split(",")
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    updateTask(showEditModal.id, {
      title: editTitle,
      description: editDesc,
      priority: editPriority,
      status: editStatus,
      dueDate: editDueDate,
      labels: labelArray,
      projectId: editProjId || undefined,
    })

    setShowEditModal(null)
  }

  // Handle Status Change
  const handleStatusChange = (id: string, status: Task["status"], title: string) => {
    updateTaskStatus(id, status)
    addActivityLog({
      id: `act-task-status-${Date.now()}`,
      type: "TASK",
      title: "Status Tugas Diperbarui",
      description: `Mengubah status tugas '${title}' menjadi '${status}'.`,
      timestamp: new Date().toISOString()
    })
  }

  // Handle Delete Confirm
  const confirmDelete = () => {
    if (showDeleteConfirm) {
      deleteTask(showDeleteConfirm.id)
      setShowDeleteConfirm(null)
    }
  }

  // Handle Convert Confirm
  const confirmConvert = () => {
    if (showConvertConfirm) {
      convertTaskToProject(showConvertConfirm.id)
      setShowConvertConfirm(null)
    }
  }

  // Trigger AI Breakdown Simulation
  const triggerAIBreakdown = (task: Task) => {
    const rawBreakdown = 
`=== RENCANA AKSI SUB-TUGAS (AI) ===
- Uraian 1: Identifikasi requirement inti dan batasan spesifikasi teknis dari tugas "${task.title}".
- Uraian 2: Implementasi mock UI statis dengan validasi contrast WCAG AA.
- Uraian 3: Lakukan uji verifikasi menyeluruh untuk memastikan konsistensi alur data.`

    setAiOriginalOutput(rawBreakdown)
    setAiUserRevision(rawBreakdown)
    setAiFeedbackReason("")
    setShowAIModal(task)
    setActiveTaskMenu(null)
  }

  // Save AI Breakdown feedback dataset
  const saveAIBreakdownFeedback = () => {
    if (!showAIModal) return
    // Save to task description
    const updatedDesc = showAIModal.description 
      ? `${showAIModal.description}\n\n${aiUserRevision}`
      : aiUserRevision
    
    updateTask(showAIModal.id, { description: updatedDesc })

    logAIFeedback("task_breakdown", aiOriginalOutput, {
      revision: aiUserRevision,
      reason: aiFeedbackReason || "Penyelarasan bahasa & urutan tugas developer lokal"
    })

    alert("Sub-tugas berhasil disisipkan ke deskripsi tugas dan feedback dataset AI telah disimpan!")
    setShowAIModal(null)
  }

  const getProjectName = (projId?: string) => {
    if (!projId) return ""
    return projects.find((p) => p.id === projId)?.title || ""
  }

  const getProjectColor = (projId?: string) => {
    if (!projId) return ""
    return projects.find((p) => p.id === projId)?.color || "#7c3aed"
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
            <ListTodo className="w-8 h-8 text-violet-500" />
            Tasks Board &amp; List
          </h2>
          <p className="text-zinc-550 dark:text-zinc-400 mt-1 text-xs font-semibold leading-relaxed">
            Kelola tugas harian Anda, kelola alur kerja Kanban, duplikasi tugas, konversi tugas ke proyek, atau gunakan AI untuk memecah sub-tugas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggler */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/80">
            <button
              onClick={() => setViewMode("board")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "board"
                  ? "bg-white dark:bg-zinc-850 text-violet-605 dark:text-violet-405 shadow-sm"
                  : "text-zinc-500 dark:text-zinc-405"
              }`}
            >
              <KanbanSquare className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "list"
                  ? "bg-white dark:bg-zinc-850 text-violet-605 dark:text-violet-405 shadow-sm"
                  : "text-zinc-500 dark:text-zinc-405"
              }`}
            >
              <ListTodo className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-violet-650 to-indigo-650 text-white px-4 py-2.5 rounded-xl text-xs font-black hover:from-violet-600 hover:to-indigo-600 shadow-md shadow-violet-500/10 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Task</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center">
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-405" />
          <input
            type="text"
            placeholder="Cari tugas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-205 dark:border-zinc-800 focus:border-violet-500 focus:outline-none dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-205 dark:border-zinc-800 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="text-xs bg-transparent focus:outline-none dark:text-white w-full sm:w-auto font-bold"
            >
              <option value="ALL">Semua Prioritas</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-955 px-3 py-1.5 rounded-xl border border-zinc-205 dark:border-zinc-800 w-full sm:w-auto">
            <FolderDot className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filterProject}
              onChange={(e) => setFilterProject(e.target.value)}
              className="text-xs bg-transparent focus:outline-none dark:text-white w-full sm:w-auto font-bold"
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
      </div>

      {/* CONTENT */}
      {viewMode === "board" ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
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
                          <span className="text-[9px] font-black text-zinc-500">
                            {getProjectName(t.projectId)}
                          </span>
                        </div>
                      )}

                      <div>
                        <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1 leading-snug">
                          {t.title}
                        </h4>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-405 mt-1 line-clamp-3 leading-relaxed font-semibold">
                          {t.description}
                        </p>
                      </div>

                      {/* Labels */}
                      {t.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {t.labels.map((l) => (
                            <span
                              key={l}
                              className="text-[8px] font-black text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-850 px-1.5 py-0.5 rounded border border-zinc-200/10"
                            >
                              {l}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-400">
                          <Calendar className="w-3 h-3 text-zinc-400" />
                          <span>{t.dueDate}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${
                            t.priority === "HIGH" 
                              ? "text-red-500 bg-red-500/10 border border-red-500/20" 
                              : t.priority === "MEDIUM" 
                              ? "text-amber-500 bg-amber-500/10 border border-amber-500/20" 
                              : "text-zinc-500 bg-zinc-500/10 border border-zinc-500/20"
                          }`}>
                            {t.priority}
                          </span>
                        </div>
                      </div>

                      {/* Three dot context menu */}
                      <div className="absolute top-2 right-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveTaskMenu(activeTaskMenu === t.id ? null : t.id)
                          }}
                          className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-450 dark:text-zinc-400 transition-colors"
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>

                        <AnimatePresence>
                          {activeTaskMenu === t.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveTaskMenu(null)} />
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="absolute right-0 mt-1 w-44 bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 rounded-xl shadow-xl z-20 py-1.5 space-y-0.5"
                              >
                                <button
                                  onClick={() => openEditModal(t)}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                                >
                                  <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                                  <span>Edit Tugas</span>
                                </button>
                                <button
                                  onClick={() => {
                                    duplicateTask(t.id)
                                    setActiveTaskMenu(null)
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                                >
                                  <Copy className="w-3.5 h-3.5 text-amber-500" />
                                  <span>Duplikasi</span>
                                </button>
                                <button
                                  onClick={() => {
                                    triggerAIBreakdown(t)
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                                  <span>✨ Uraikan dengan AI</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setShowConvertConfirm(t)
                                    setActiveTaskMenu(null)
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left"
                                >
                                  <FolderKanban className="w-3.5 h-3.5 text-emerald-500" />
                                  <span>Jadikan Proyek</span>
                                </button>
                                <div className="border-t border-zinc-100 dark:border-zinc-800 my-1" />
                                <button
                                  onClick={() => {
                                    setShowDeleteConfirm(t)
                                    setActiveTaskMenu(null)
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
                  ))}
                  {statusTasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                      <p className="text-[10px] font-bold">Kolom Kosong</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* LIST VIEW */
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
                {filteredTasks.map((t) => (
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
                                key={l}
                                className="text-[8px] font-black text-zinc-550 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-200/10"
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
                        onChange={(e) => handleStatusChange(t.id, e.target.value as Task["status"], t.title)}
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
                        <span className="text-zinc-400 font-bold">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => triggerAIBreakdown(t)}
                          className="p-1.5 hover:text-violet-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                          title="✨ Uraikan dengan AI"
                        >
                          <Sparkles className="w-4 h-4 text-violet-500" />
                        </button>
                        <button
                          onClick={() => openEditModal(t)}
                          className="p-1.5 hover:text-blue-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4 text-blue-500" />
                        </button>
                        <button
                          onClick={() => duplicateTask(t.id)}
                          className="p-1.5 hover:text-amber-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                          title="Duplikasi"
                        >
                          <Copy className="w-4 h-4 text-amber-500" />
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(t)}
                          className="p-1.5 hover:text-red-500 rounded text-zinc-450 dark:text-zinc-400 transition-colors"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-zinc-400 font-bold">
                      Tidak ada tugas yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD TASK MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10"
            >
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-zinc-450 hover:text-zinc-650 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-black text-zinc-950 dark:text-white mb-4">
                Tambah Tugas Baru
              </h3>

              <form onSubmit={handleAddTask} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-550 mb-1">
                    Judul Tugas
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Contoh: Desain landing page"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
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
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as Task["priority"])}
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
                      Status Awal
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as Task["status"])}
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
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                      Hubungkan ke Proyek
                    </label>
                    <select
                      value={newProjId}
                      onChange={(e) => setNewProjId(e.target.value)}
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
                    value={newLabels}
                    onChange={(e) => setNewLabels(e.target.value)}
                    placeholder="Contoh: UI, Frontend, Penting"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-gradient-to-r from-violet-650 to-indigo-650 text-white rounded-xl font-extrabold hover:from-violet-600 hover:to-indigo-600 shadow-md shadow-violet-500/10 transition-all"
                  >
                    Simpan Tugas
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT TASK MODAL */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditModal(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10"
            >
              <button
                onClick={() => setShowEditModal(null)}
                className="absolute top-4 right-4 text-zinc-450 hover:text-zinc-650 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-black text-zinc-950 dark:text-white mb-4">
                Edit Rincian Tugas
              </h3>

              <form onSubmit={handleEditTask} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    Judul Tugas
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                      Prioritas
                    </label>
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value as Task["priority"])}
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
                      Status Tugas
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as Task["status"])}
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
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-555 mb-1">
                      Hubungkan ke Proyek
                    </label>
                    <select
                      value={editProjId}
                      onChange={(e) => setEditProjId(e.target.value)}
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
                    value={editLabels}
                    onChange={(e) => setEditLabels(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(null)}
                    className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-violet-605 hover:bg-violet-505 text-white rounded-xl font-extrabold shadow-md transition-all"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRM OVERLAY */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl z-10 text-center space-y-5"
            >
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Hapus Tugas Ini?</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold leading-relaxed">
                  Apakah Anda yakin ingin menghapus tugas &quot;<span className="text-zinc-900 dark:text-white font-bold">{showDeleteConfirm.title}</span>&quot;? Tindakan ini bersifat permanen.
                </p>
              </div>
              <div className="flex gap-3 text-xs">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-extrabold transition-all shadow-md"
                >
                  Ya, Hapus
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONVERT TASK TO PROJECT CONFIRM OVERLAY */}
      <AnimatePresence>
        {showConvertConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConvertConfirm(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-sm p-6 shadow-2xl z-10 text-center space-y-5"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                <FolderKanban className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">Konversi Tugas ke Proyek</h3>
                <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold leading-relaxed">
                  Konversi tugas &quot;<span className="text-zinc-900 dark:text-white font-bold">{showConvertConfirm.title}</span>&quot; menjadi Proyek mandiri? Nama tugas akan dijadikan basis judul proyek baru.
                </p>
              </div>
              <div className="flex gap-3 text-xs">
                <button
                  onClick={() => setShowConvertConfirm(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={confirmConvert}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-extrabold transition-all shadow-md"
                >
                  Ya, Konversi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI TASK BREAKDOWN EDITABLE DIALOG */}
      <AnimatePresence>
        {showAIModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAIModal(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-violet-500 animate-bounce" />
                  <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                    NEXAI Uraikan Sub-Tugas Cerdas
                  </h3>
                </div>
                <button
                  onClick={() => setShowAIModal(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Hasil Analisis Sub-tugas AI (Dapat Diedit):</label>
                  <textarea
                    value={aiUserRevision}
                    onChange={(e) => setAiUserRevision(e.target.value)}
                    rows={6}
                    className="w-full p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl font-mono text-[10px] leading-relaxed text-zinc-800 dark:text-zinc-300 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">
                    Mengapa Anda Mengoreksi Sub-tugas Ini? (Untuk AI Learning)
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: Saya ingin menambahkan sub-tugas uji API gateway..."
                    value={aiFeedbackReason}
                    onChange={(e) => setAiFeedbackReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-[11px] font-semibold text-zinc-900 dark:text-white placeholder-zinc-450 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 text-xs pt-2">
                <button
                  onClick={() => setShowAIModal(null)}
                  className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  onClick={saveAIBreakdownFeedback}
                  className="flex-1 py-2.5 bg-violet-650 hover:bg-violet-600 text-white rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Sisipkan &amp; Simpan Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
