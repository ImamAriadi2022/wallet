"use client"

import React, { useState, useEffect, useRef } from "react"
import { useApp } from "@/context/AppContext"
import { useAuth } from "@/context/AuthContext"
import { apiClient } from "@/lib/api-client"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Users, FolderKanban, ListTodo, FileText, Upload, ArrowLeft, 
  Lock, Unlock, UserPlus, Calendar, Plus
} from "lucide-react"

export default function TeamWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { teams, addTeamMember, projects, tasks, updateProject, addTask, updateTask, updateTaskStatus, addTeamFile, deleteTeamFile, refreshTeams, refreshTasksAndProjects, featureFlags, setFeatureFlag } = useApp()
  const { currentUser } = useAuth()
  const router = useRouter()
  const resolvedParams = React.use(params)
  const teamId = resolvedParams.id
  
  // Find current team
  const team = teams.find((t) => t.id === teamId)

  // Local state for tabs
  const [activeTab, setActiveTab] = useState<"projects" | "tasks" | "members" | "files">("projects")
  
  // Local state for modals
  const [showMemberModal, setShowMemberModal] = useState(false)
  const [newMemberName, setNewMemberName] = useState("")
  const [newMemberRole, setNewMemberRole] = useState<"Admin" | "Member" | "Viewer">("Member")

  // Local state for project editing (no creation — projects already exist)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [editProjectName, setEditProjectName] = useState("")
  const [editProjectDesc, setEditProjectDesc] = useState("")
  const [editProjectColor, setEditProjectColor] = useState("#8b5cf6")
  const [editProjectStatus, setEditProjectStatus] = useState<"PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD" | "CANCELLED">("PLANNING")
  const [isSavingProject, setIsSavingProject] = useState(false)

  // Local state for task creation & interaction
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskDesc, setNewTaskDesc] = useState("")
  const [newTaskPriority, setNewTaskPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM")
  const [newTaskDueDate, setNewTaskDueDate] = useState("")
  const [newTaskAssigneeId, setNewTaskAssigneeId] = useState("")
  const [taskChecklist, setTaskChecklist] = useState<string[]>([])
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("")

  // Local state for task detail modal & editing
  const [selectedTask, setSelectedTask] = useState<any | null>(null)
  const [newDetailSubtaskTitle, setNewDetailSubtaskTitle] = useState("")
  const [isEditingTask, setIsEditingTask] = useState(false)
  const [editTaskTitle, setEditTaskTitle] = useState("")
  const [editTaskDesc, setEditTaskDesc] = useState("")
  const [editTaskPriority, setEditTaskPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM")
  const [editTaskDueDate, setEditTaskDueDate] = useState("")
  const [editTaskAssigneeId, setEditTaskAssigneeId] = useState("")

  const [userSuggestions, setUserSuggestions] = useState<any[]>([])
  const [isSearchingUser, setIsSearchingUser] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const MAX_TEAM_STORAGE = 15 * 1024 * 1024 // 15 MB in bytes

  const calculateTeamStorageUsed = (teamFiles: any[]) => {
    return (teamFiles || []).reduce((total, f) => {
      const match = f.size.match(/^([\d.]+)\s*(Bytes|KB|MB|GB)$/i)
      if (!match) return total
      const val = parseFloat(match[1])
      const unit = match[2].toUpperCase()
      const multipliers: Record<string, number> = { BYTES: 1, KB: 1024, MB: 1048576, GB: 1073741824 }
      return total + val * (multipliers[unit] || 0)
    }, 0)
  }

  const isStorageFull = (teamFiles: any[]) => {
    const usedBytes = calculateTeamStorageUsed(teamFiles)
    return usedBytes >= MAX_TEAM_STORAGE
  }

  const getRemainingStorageMB = (teamFiles: any[]) => {
    const usedBytes = calculateTeamStorageUsed(teamFiles)
    return Math.max(0, (MAX_TEAM_STORAGE - usedBytes) / 1048576)
  }

  useEffect(() => {
    if (newMemberName.trim().length < 2) {
      setUserSuggestions([])
      setIsSearchingUser(false)
      return
    }

    setIsSearchingUser(true)

    const delayDebounce = setTimeout(async () => {
      try {
        const res = await apiClient.get<any>(`/api/users/search?q=${encodeURIComponent(newMemberName)}`)
        if (res.success && res.data) {
          setUserSuggestions(res.data)
        } else {
          setUserSuggestions([])
        }
      } catch (err) {
        console.error("Failed to search users:", err)
        setUserSuggestions([])
      } finally {
        setIsSearchingUser(false)
      }
    }, 300)

    return () => clearTimeout(delayDebounce)
  }, [newMemberName])

  useEffect(() => {
    refreshTeams()
    refreshTasksAndProjects()
  }, [teamId, refreshTeams, refreshTasksAndProjects])

  // RENDER: Feature Flag Locked State
  if (!featureFlags.ENABLE_TEAMS) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-full bg-violet-500/5 dark:bg-violet-950/20 border border-violet-500/10 text-violet-400 flex items-center justify-center mb-5 animate-bounce">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-black text-zinc-900 dark:text-white">Workspace Kolaboratif Terkunci</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-450 mt-2 max-w-sm leading-relaxed font-semibold">
          Fitur ini dinonaktifkan secara default oleh sistem Feature Flags monetisasi. Anda dapat mengaktifkannya di sini atau di menu Pengaturan.
        </p>
        <button
          onClick={() => setFeatureFlag("ENABLE_TEAMS", true)}
          className="mt-6 nx-btn-primary nx-btn-primary-glow text-white rounded-xl px-5 py-3 text-xs font-bold transition-all flex items-center gap-2"
        >
          <Unlock className="w-4 h-4" />
          <span>Aktifkan Fitur Teams</span>
        </button>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Tim tidak ditemukan!</h2>
        <button
          onClick={() => router.push("/teams")}
          className="mt-4 text-xs font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Tim
        </button>
      </div>
    )
  }

  // Handle Add Member
  const handleAddMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMemberName.trim()) return

    await addTeamMember(team.id, newMemberName, newMemberRole)
    setNewMemberName("")
    setNewMemberRole("Member")
    setShowMemberModal(false)
  }

  const handleStartEditProject = (p: any) => {
    // Parse description safely — it may be JSON-encoded from DB
    let desc = p.description || ""
    if (desc.startsWith("{")) {
      try {
        const parsed = JSON.parse(desc)
        desc = parsed.description || ""
      } catch {}
    }
    setEditingProjectId(p.id)
    setEditProjectName(p.name)
    setEditProjectDesc(desc)
    setEditProjectColor(p.color || "#8b5cf6")
    setEditProjectStatus(p.status || "PLANNING")
  }

  const handleCancelEditProject = () => {
    setEditingProjectId(null)
  }

  const handleSaveEditProject = async (projectId: string) => {
    if (!editProjectName.trim()) return
    setIsSavingProject(true)
    try {
      await updateProject(projectId, {
        name: editProjectName,
        description: editProjectDesc,
        color: editProjectColor,
        status: editProjectStatus,
      })
      await refreshTasksAndProjects()
      setEditingProjectId(null)
    } catch (err) {
      console.error("Failed to save project:", err)
    } finally {
      setIsSavingProject(false)
    }
  }

  const handleAddSubtaskItem = () => {
    if (!newSubtaskTitle.trim()) return
    setTaskChecklist((prev) => [...prev, newSubtaskTitle.trim()])
    setNewSubtaskTitle("")
  }

  const handleRemoveSubtaskItem = (index: number) => {
    setTaskChecklist((prev) => prev.filter((_, i) => i !== index))
  }

  const handleToggleChecklistItem = async (itemIndex: number) => {
    if (!selectedTask || !selectedTask.checklist) return
    
    if (isStorageFull(team.files)) {
      const remainingMB = getRemainingStorageMB(team.files).toFixed(1)
      alert(`Penyimpanan tim penuh! Tidak bisa mengubah status sub-tugas. Sisa kapasitas: ${remainingMB} MB dari batas 15 MB. Hapus beberapa file untuk membuat ruang.`)
      return
    }

    const updatedChecklist = selectedTask.checklist.map((item: any, idx: number) =>
      idx === itemIndex ? { ...item, isDone: !item.isDone } : item
    )

    const updatedTask = { ...selectedTask, checklist: updatedChecklist }
    setSelectedTask(updatedTask)

    try {
      await updateTask(selectedTask.id, {
        checklist: updatedChecklist.map(({ id, title, isDone }: any) => ({ id, title, isDone }))
      })
      await refreshTasksAndProjects()
    } catch (err) {
      console.error("Failed to toggle subtask:", err)
    }
  }

  const handleAddDetailSubtask = async () => {
    if (!selectedTask || !newDetailSubtaskTitle.trim()) return
    
    if (isStorageFull(team.files)) {
      const remainingMB = getRemainingStorageMB(team.files).toFixed(1)
      alert(`Penyimpanan tim penuh! Tidak bisa menambah sub-tugas. Sisa kapasitas: ${remainingMB} MB dari batas 15 MB. Hapus beberapa file untuk membuat ruang.`)
      return
    }
    
    const newSubtask = { title: newDetailSubtaskTitle.trim(), isDone: false }
    const updatedChecklist = [...(selectedTask.checklist || []), newSubtask]

    setSelectedTask({ ...selectedTask, checklist: updatedChecklist as any })
    setNewDetailSubtaskTitle("")

    try {
      await updateTask(selectedTask.id, {
        checklist: updatedChecklist.map((item: any) => ({
          id: item.id,
          title: item.title,
          isDone: item.isDone,
        }))
      })
      await refreshTasksAndProjects()
    } catch (err) {
      console.error("Failed to add subtask:", err)
    }
  }

  const handleToggleTaskStatus = async () => {
    if (!selectedTask) return
    
    if (isStorageFull(team.files)) {
      const remainingMB = getRemainingStorageMB(team.files).toFixed(1)
      alert(`Penyimpanan tim penuh! Tidak bisa mengubah status tugas. Sisa kapasitas: ${remainingMB} MB dari batas 15 MB. Hapus beberapa file untuk membuat ruang.`)
      return
    }

    const nextStatus = selectedTask.status === "DONE" ? "TODO" : "DONE"
    
    setSelectedTask({ ...selectedTask, status: nextStatus })

    try {
      await updateTaskStatus(selectedTask.id, nextStatus)
      await refreshTasksAndProjects()
    } catch (err) {
      console.error("Failed to toggle task status:", err)
    }
  }

  const handleStartEditTask = () => {
    if (!selectedTask) return
    setEditTaskTitle(selectedTask.title)
    setEditTaskDesc(selectedTask.description || "")
    setEditTaskPriority(selectedTask.priority)
    setEditTaskDueDate(selectedTask.dueDate.split("T")[0])
    setEditTaskAssigneeId(selectedTask.assigneeId || "")
    setIsEditingTask(true)
  }

  const handleSaveEditTask = async () => {
    if (!selectedTask) return
    
    if (isStorageFull(team.files)) {
      const remainingMB = getRemainingStorageMB(team.files).toFixed(1)
      alert(`Penyimpanan tim penuh! Tidak bisa mengedit tugas. Sisa kapasitas: ${remainingMB} MB dari batas 15 MB. Hapus beberapa file untuk membuat ruang.`)
      return
    }

    try {
      await updateTask(selectedTask.id, {
        title: editTaskTitle,
        description: editTaskDesc,
        priority: editTaskPriority,
        dueDate: editTaskDueDate,
        assigneeId: editTaskAssigneeId || undefined
      })
      const updated = {
        ...selectedTask,
        title: editTaskTitle,
        description: editTaskDesc,
        priority: editTaskPriority,
        dueDate: editTaskDueDate,
        assigneeId: editTaskAssigneeId || undefined,
        assignee: editTaskAssigneeId 
          ? team.members.find(m => m.userId === editTaskAssigneeId)
          : undefined
      }
      setSelectedTask(updated)
      setIsEditingTask(false)
      await refreshTasksAndProjects()
    } catch (err) {
      console.error("Failed to update task details:", err)
    }
  }

  const handleAddTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    if (isStorageFull(team.files)) {
      const remainingMB = getRemainingStorageMB(team.files).toFixed(1)
      alert(`Penyimpanan tim penuh! Tidak bisa menambah tugas baru. Sisa kapasitas: ${remainingMB} MB dari batas 15 MB. Hapus beberapa file untuk membuat ruang.`)
      return
    }

    const newTask = {
      id: `tsk-${Date.now()}`,
      title: newTaskTitle,
      description: newTaskDesc,
      priority: newTaskPriority,
      status: "TODO" as const,
      dueDate: newTaskDueDate || new Date().toISOString().split("T")[0],
      teamId: team.id,
      assigneeId: newTaskAssigneeId || undefined,
      checklist: taskChecklist.map((title) => ({ id: "", title, isDone: false })),
      labels: []
    }

    await addTask(newTask)
    setNewTaskTitle("")
    setNewTaskDesc("")
    setNewTaskPriority("MEDIUM")
    setNewTaskDueDate("")
    setNewTaskAssigneeId("")
    setTaskChecklist([])
    setShowTaskModal(false)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    const currentUsedBytes = calculateTeamStorageUsed(team.files)

    if (currentUsedBytes + selectedFile.size > MAX_TEAM_STORAGE) {
      const remainingMB = getRemainingStorageMB(team.files).toFixed(1)
      alert(`Penyimpanan tim penuh! Sisa kapasitas: ${remainingMB} MB dari batas 15 MB.`)
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    setUploading(true)
    const bytes = selectedFile.size
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    const formattedSize = parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]

    try {
      await addTeamFile(team.id, selectedFile.name, formattedSize, bytes)
    } catch (err) {
      console.error("Failed to upload team file:", err)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  // Filter tasks belonging to team projects or tasks list
  const teamProjects = projects.filter((p) => p.teamId === team.id)
  const teamTasks = tasks.filter((t) => t.teamId === team.id)

  // Storage status for header indicator
  const storageUsedBytes = calculateTeamStorageUsed(team.files)
  const storageUsedPct = Math.min((storageUsedBytes / MAX_TEAM_STORAGE) * 100, 100)
  const isStorageFullGlobal = storageUsedBytes >= MAX_TEAM_STORAGE
  const storageRemainingMB = getRemainingStorageMB(team.files)

  return (
    <div className="space-y-6 pb-10">
      {/* Back navigation & Header */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => router.push("/teams")}
          className="text-xs font-bold text-zinc-550 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1.5 self-start transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Semua Tim</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 px-2 py-0.5 rounded-full border border-violet-100 dark:border-violet-900/50">
                Workspace Kolaboratif
              </span>
            </div>
            <h1 className="text-2xl font-black text-zinc-900 dark:text-white mt-1.5 flex items-center gap-2.5">
              {team.name}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl font-medium leading-relaxed">
              {team.description || "Workspace terintegrasi untuk pendelegasian tugas, files sharing, dan pelacakan progress project."}
            </p>
          </div>
        </div>
      </div>

      {/* Storage Indicator Bar */}
      <div className={`bg-white dark:bg-zinc-900 border rounded-2xl p-4 transition-colors ${
        isStorageFullGlobal 
          ? 'border-red-500/30 bg-red-500/5 dark:bg-red-950/5' 
          : storageUsedPct >= 70 
            ? 'border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/5' 
            : 'border-zinc-200 dark:border-zinc-800'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              isStorageFullGlobal ? 'bg-red-500/10 text-red-500' : 
              storageUsedPct >= 70 ? 'bg-amber-500/10 text-amber-500' : 
              'bg-violet-500/10 text-violet-500'
            }`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900 dark:text-white">Penyimpanan Tim</p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold">
                {storageRemainingMB.toFixed(1)} MB tersisa dari 15 MB ({storageUsedPct.toFixed(0)}% terpakai)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isStorageFullGlobal ? 'bg-red-500' : storageUsedPct >= 70 ? 'bg-amber-500' : 'bg-violet-600'
                }`}
                style={{ width: `${storageUsedPct}%` }}
              />
            </div>
            {isStorageFullGlobal && (
              <span className="text-[10px] font-black text-red-600 dark:text-red-400 whitespace-nowrap flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Penuh - Hapus file untuk ruang
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs bar */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6">
        {[
          { id: "projects", label: "Proyek Tim", icon: FolderKanban },
          { id: "tasks", label: "Tugas Bersama", icon: ListTodo },
          { id: "members", label: "Daftar Anggota", icon: Users },
          { id: "files", label: "File Berbagi", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as "projects" | "tasks" | "members" | "files")}
              className={`flex items-center gap-2 py-3 text-xs font-bold border-b-2 transition-all relative ${
                active
                  ? "border-violet-600 text-violet-650 dark:text-violet-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {active && (
                <motion.div
                  layoutId="active-team-tab"
                  className="absolute bottom-0 inset-x-0 h-[2px] bg-violet-650 dark:bg-violet-400"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Contents */}
      <div className="mt-4">
        <AnimatePresence mode="wait">
          {activeTab === "projects" && (() => {
            const isTeamOwner = currentUser?.id === team.ownerId
            const statusConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
              PLANNING:  { label: "Perencanaan",  color: "text-blue-600 dark:text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20" },
              ACTIVE:    { label: "Aktif",         color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
              COMPLETED: { label: "Selesai",       color: "text-violet-600 dark:text-violet-400",  bg: "bg-violet-500/10", border: "border-violet-500/20" },
              ON_HOLD:   { label: "Ditangguhkan",  color: "text-amber-600 dark:text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20" },
              CANCELLED: { label: "Dibatalkan",    color: "text-red-600 dark:text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/20" },
            }
            return (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-zinc-900 dark:text-white">Overview Proyek Tim</h3>
                    <p className="text-[11px] text-zinc-450 font-semibold mt-0.5">{teamProjects.length} proyek terhubung ke workspace ini</p>
                  </div>
                  {isTeamOwner && (
                    <span className="text-[10px] font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 px-2.5 py-1 rounded-full border border-violet-200 dark:border-violet-900/50">
                      Mode Owner — Bisa Edit
                    </span>
                  )}
                </div>

                {/* Empty state */}
                {teamProjects.length === 0 ? (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 text-center flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/30 flex items-center justify-center">
                      <FolderKanban className="w-7 h-7 text-violet-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Proyek di Tim Ini</h4>
                      <p className="text-[11px] text-zinc-450 mt-1 max-w-xs leading-relaxed font-semibold">
                        Proyek akan muncul di sini setelah anggota tim membuat proyek dan menghubungkannya ke workspace ini.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {teamProjects.map((p) => {
                      const isProjectOwner = isTeamOwner || currentUser?.id === p.userId
                      const isEditing = editingProjectId === p.id
                      const sc = statusConfig[p.status] || statusConfig["PLANNING"]

                      // Parse description safely — it may still be a JSON string from the DB
                      let safeDesc = p.description || ""
                      if (safeDesc.startsWith("{")) {
                        try {
                          const parsed = JSON.parse(safeDesc)
                          safeDesc = parsed.description || ""
                        } catch {}
                      }

                      // Task stats sourced from tugas bersama (team tasks)
                      const totalTasks = teamTasks.length
                      const doneTasks = teamTasks.filter(t => t.status === "DONE").length
                      const calculatedPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

                      return (
                        <div
                          key={p.id}
                          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4 transition-shadow hover:shadow-md"
                        >
                          {isEditing ? (
                            /* ── Edit Form ── */
                            <div className="space-y-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] font-black text-violet-600 uppercase tracking-wider">Mode Edit Proyek</span>
                                <button onClick={handleCancelEditProject} className="text-[10px] font-bold text-zinc-400 hover:text-zinc-600">Batal</button>
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Proyek</label>
                                <input
                                  type="text"
                                  value={editProjectName}
                                  onChange={(e) => setEditProjectName(e.target.value)}
                                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Deskripsi</label>
                                <textarea
                                  value={editProjectDesc}
                                  onChange={(e) => setEditProjectDesc(e.target.value)}
                                  rows={2}
                                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors resize-none"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Status</label>
                                  <select
                                    value={editProjectStatus}
                                    onChange={(e) => setEditProjectStatus(e.target.value as any)}
                                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors"
                                  >
                                    <option value="PLANNING">Perencanaan</option>
                                    <option value="ACTIVE">Aktif</option>
                                    <option value="ON_HOLD">Ditangguhkan</option>
                                    <option value="COMPLETED">Selesai</option>
                                    <option value="CANCELLED">Dibatalkan</option>
                                  </select>
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Warna</label>
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="color"
                                      value={editProjectColor}
                                      onChange={(e) => setEditProjectColor(e.target.value)}
                                      className="w-10 h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 cursor-pointer bg-transparent p-0.5"
                                    />
                                    <span className="text-[10px] font-bold text-zinc-450">{editProjectColor}</span>
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => handleSaveEditProject(p.id)}
                                disabled={isSavingProject || !editProjectName.trim()}
                                className="w-full bg-violet-600 hover:bg-violet-700 disabled:bg-zinc-200 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-sm"
                              >
                                {isSavingProject ? "Menyimpan..." : "Simpan Perubahan"}
                              </button>
                            </div>
                          ) : (
                            /* ── Overview Card ── */
                            <>
                              {/* Top row: color dot + status + edit btn */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.color || "#8b5cf6" }} />
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide border ${sc.bg} ${sc.border} ${sc.color}`}>
                                    {sc.label}
                                  </span>
                                </div>
                                {isProjectOwner && (
                                  <button
                                    onClick={() => handleStartEditProject(p)}
                                    className="text-[10px] font-bold text-violet-500 hover:text-violet-700 flex-shrink-0 hover:underline"
                                  >
                                    Edit
                                  </button>
                                )}
                              </div>

                              {/* Project name & description */}
                              <div>
                                <h3 className="text-sm font-black text-zinc-900 dark:text-white leading-snug">{p.name}</h3>
                                {safeDesc ? (
                                  <p className="text-[11px] text-zinc-450 dark:text-zinc-400 mt-1 leading-relaxed line-clamp-2 font-semibold">{safeDesc}</p>
                                ) : (
                                  <p className="text-[11px] text-zinc-350 dark:text-zinc-600 mt-1 italic font-medium">Belum ada deskripsi.</p>
                                )}
                              </div>

                              {/* Stats row */}
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl p-3">
                                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Tugas Bersama</p>
                                  <p className="text-lg font-black text-zinc-900 dark:text-white mt-0.5">{totalTasks}</p>
                                  <p className="text-[10px] font-semibold text-zinc-450">{doneTasks} selesai</p>
                                </div>
                                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl p-3">
                                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Ketercapaian</p>
                                  <p className="text-lg font-black text-zinc-900 dark:text-white mt-0.5">{calculatedPct}%</p>
                                  <p className="text-[10px] font-semibold text-zinc-450">{doneTasks}/{totalTasks} selesai</p>
                                </div>
                              </div>

                              {/* Progress bar */}
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-[10px] font-bold text-zinc-450">
                                  <span>Ketercapaian Tugas Tim</span>
                                  <span>{calculatedPct}%</span>
                                </div>
                                <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{
                                      width: `${calculatedPct}%`,
                                      backgroundColor: p.color || "#8b5cf6"
                                    }}
                                  />
                                </div>
                              </div>

                              {/* Tugas Bersama summary */}
                              {teamTasks.length > 0 && (
                                <div className="pt-1 border-t border-zinc-100 dark:border-zinc-850">
                                  <p className="text-[10px] font-black text-zinc-450 uppercase tracking-wider mb-2">Tugas Bersama</p>
                                  <div className="space-y-1.5 max-h-24 overflow-y-auto">
                                    {teamTasks.slice(0, 5).map(t => (
                                      <div key={t.id} className="flex items-center gap-2">
                                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                                          t.status === "DONE" ? "bg-emerald-500" :
                                          t.status === "IN_PROGRESS" ? "bg-violet-500" :
                                          "bg-zinc-300 dark:bg-zinc-700"
                                        }`} />
                                        <span className={`text-[11px] font-semibold truncate ${t.status === "DONE" ? "line-through text-zinc-400" : "text-zinc-700 dark:text-zinc-300"}`}>
                                          {t.title}
                                        </span>
                                        {t.assignee && (
                                          <span className="ml-auto text-[10px] text-zinc-400 font-semibold flex-shrink-0">{t.assignee.name || t.assignee.username}</span>
                                        )}
                                      </div>
                                    ))}
                                    {teamTasks.length > 5 && (
                                      <p className="text-[10px] text-zinc-400 font-semibold">+{teamTasks.length - 5} tugas lainnya</p>
                                    )}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            )
          })()}


          {activeTab === "tasks" && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white font-black">Tugas Bersama ({teamTasks.length})</h3>
                <button
                  onClick={() => setShowTaskModal(true)}
                  disabled={isStorageFullGlobal}
                  className={`flex items-center gap-1 nx-btn-primary-solid text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm ${
                    isStorageFullGlobal 
                      ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed' 
                      : ''
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isStorageFullGlobal ? "Penyimpanan Penuh" : "Tugas Baru"}</span>
                </button>
              </div>

              {teamTasks.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 text-center flex flex-col items-center">
                  <ListTodo className="w-10 h-10 text-zinc-400 mb-3" />
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Tugas Bersama</h4>
                  <p className="text-[11px] text-zinc-450 mt-1 max-w-xs leading-relaxed font-semibold">
                    Semua tugas tim bersama akan ditampilkan di sini. Klik &quot;Tugas Baru&quot; untuk membuatnya.
                  </p>
                </div>
              ) : (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-450 font-black uppercase text-[10px] tracking-wider pb-3">
                        <th className="pb-3">Judul Tugas</th>
                        <th className="pb-3">Penanggung Jawab</th>
                        <th className="pb-3">Prioritas</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Progres Tim</th>
                        <th className="pb-3">Batas Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                      {teamTasks.map((t) => {
                        const total = t.checklist ? t.checklist.length : 0
                        const done = t.checklist ? t.checklist.filter(c => c.isDone).length : 0
                        const pct = total > 0 ? Math.round((done / total) * 100) : (t.status === "DONE" ? 100 : 0)
                        
                        return (
                          <tr 
                            key={t.id} 
                            onClick={() => setSelectedTask(t)}
                            className="hover:bg-zinc-50 dark:hover:bg-zinc-950/40 transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 pr-2 font-bold text-zinc-900 dark:text-white">
                              <div>
                                <p className="leading-snug">{t.title}</p>
                                {t.description && (
                                  <p className="text-[10px] font-medium text-zinc-450 truncate max-w-xs mt-0.5">{t.description}</p>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 pr-2">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center text-white font-extrabold text-[9px] overflow-hidden shadow-sm">
                                  {t.assignee?.avatar && (t.assignee.avatar.startsWith("/") || t.assignee.avatar.startsWith("http")) ? (
                                    <img src={t.assignee.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                  ) : (
                                    t.assignee?.avatar || t.assignee?.name?.slice(0, 1).toUpperCase() || "?"
                                  )}
                                </div>
                                <span className="font-semibold text-zinc-700 dark:text-zinc-300">{t.assignee?.name || t.assignee?.username || "Belum Ditugaskan"}</span>
                              </div>
                            </td>
                            <td className="py-3.5 pr-2">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide ${
                                t.priority === "HIGH" || t.priority === "URGENT"
                                  ? "bg-red-500/10 border border-red-500/20 text-red-500" 
                                  : t.priority === "MEDIUM" 
                                  ? "bg-amber-500/10 border border-amber-500/20 text-amber-500" 
                                  : "bg-zinc-500/10 border border-zinc-500/20 text-zinc-500"
                              }`}>
                                {t.priority}
                              </span>
                            </td>
                            <td className="py-3.5 pr-2">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide ${
                                t.status === "DONE"
                                  ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                                  : t.status === "IN_PROGRESS"
                                  ? "bg-violet-500/10 border border-violet-500/20 text-violet-500"
                                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                              }`}>
                                {t.status === "IN_PROGRESS" ? "Sedang Berjalan" : t.status === "DONE" ? "Selesai" : t.status}
                              </span>
                            </td>
                            <td className="py-3.5 pr-2">
                              <div className="flex flex-col gap-1 w-24">
                                <div className="flex justify-between text-[9px] font-bold text-zinc-450 leading-none">
                                  <span>{pct}%</span>
                                  <span>{done}/{total} subtask</span>
                                </div>
                                <div className="w-full h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 text-zinc-500 font-semibold flex items-center gap-1 leading-none mt-2.5">
                              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                              <span>{t.dueDate}</span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "members" && (
            <motion.div
              key="members"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white">Daftar Anggota Tim ({team.members.length})</h3>
                <button
                  onClick={() => setShowMemberModal(true)}
                  className="flex items-center gap-1 nx-btn-primary-solid text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Undang Anggota</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {team.members.map((member) => (
                  <div
                    key={member.id}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex items-center justify-between shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md overflow-hidden">
                        {member.avatar && (member.avatar.startsWith("/") || member.avatar.startsWith("http")) ? (
                          <img src={member.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          member.avatar
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{member.name}</h4>
                        <span className="text-[10px] text-zinc-450 mt-0.5 block">{member.role}</span>
                      </div>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      member.role === "Owner" 
                        ? "bg-violet-500/10 border border-violet-500/20 text-violet-500" 
                        : member.role === "Admin" 
                        ? "bg-blue-500/10 border border-blue-500/20 text-blue-500" 
                        : "bg-zinc-500/10 border border-zinc-500/20 text-zinc-500"
                    }`}>
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "files" && (() => {
            const isTeamOwner = currentUser?.id === team.ownerId
            const currentMember = team.members.find(m => m.userId === currentUser?.id)
            const currentRole = isTeamOwner ? "Owner" : (currentMember?.role || "Viewer")
            const canUpload = currentRole === "Owner" || currentRole === "Admin" || currentRole === "Member"
            const canDownload = canUpload

            // Use shared storage utilities
            const usedBytes = calculateTeamStorageUsed(team.files)
            const usedMB = (usedBytes / 1048576).toFixed(1)
            const usedPct = Math.min((usedBytes / MAX_TEAM_STORAGE) * 100, 100)
            const isStorageFull = usedBytes >= MAX_TEAM_STORAGE
            const storageBarColor = usedPct >= 90 ? "bg-red-500" : usedPct >= 70 ? "bg-amber-500" : "bg-violet-600"
            const storageTextColor = usedPct >= 90 ? "text-red-600 dark:text-red-400" : usedPct >= 70 ? "text-amber-600 dark:text-amber-400" : "text-violet-600 dark:text-violet-400"

            const getFileIcon = (name: string) => {
              const ext = name.split(".").pop()?.toLowerCase() || ""
              if (["jpg","jpeg","png","gif","svg","webp"].includes(ext)) return { label: "IMG", color: "text-pink-600 dark:text-pink-400", bg: "bg-pink-50 dark:bg-pink-950/40" }
              if (["pdf"].includes(ext)) return { label: "PDF", color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-950/40" }
              if (["doc","docx"].includes(ext)) return { label: "DOC", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-950/40" }
              if (["xls","xlsx","csv"].includes(ext)) return { label: "XLS", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/40" }
              if (["ppt","pptx"].includes(ext)) return { label: "PPT", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-950/40" }
              if (["zip","rar","7z","tar"].includes(ext)) return { label: "ZIP", color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/40" }
              return { label: ext.toUpperCase() || "FILE", color: "text-violet-600 dark:text-violet-400", bg: "bg-violet-50 dark:bg-violet-950/40" }
            }

            const handleDownloadFile = async (file: any) => {
              if (!canDownload) return
              try {
                // Generate a dummy file with the file name as placeholder since no binary storage
                const blob = new Blob([`File: ${file.name}\nSize: ${file.size}\nUploaded by: ${file.uploader}\nDate: ${file.date}\n\n[File content not available - binary storage not implemented]`], { type: "text/plain" })
                const url = URL.createObjectURL(blob)
                const a = document.createElement("a")
                a.href = url
                a.download = file.name
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
              } catch (err) {
                console.error("Download failed:", err)
              }
            }

            return (
              <motion.div
                key="files"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-black text-zinc-900 dark:text-white">File Berbagi Tim</h3>
                    <p className="text-[10px] text-zinc-450 font-semibold mt-0.5">
                      {canUpload ? "Anda dapat mengunggah & mengunduh file" : "Mode Viewer — hanya dapat melihat daftar file"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {canUpload ? (
                      <>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        <button
                          onClick={triggerFileSelect}
                          disabled={uploading || isStorageFull}
                          className="flex items-center gap-1.5 nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-450 disabled:cursor-not-allowed text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-sm"
                        >
                          <Upload className="w-4 h-4" />
                          <span>{uploading ? "Mengunggah..." : isStorageFull ? "Penyimpanan Penuh" : "Unggah File"}</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] font-bold bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-900/50">
                        Viewer — Tidak bisa unggah/unduh
                      </span>
                    )}
                  </div>
                </div>

                {/* Storage usage bar */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                      </svg>
                      <span className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Penyimpanan Tim</span>
                    </div>
                    <span className={`text-[11px] font-black ${storageTextColor}`}>
                      {usedMB} MB <span className="font-medium text-zinc-400">/ 15 MB</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${storageBarColor}`}
                      style={{ width: `${usedPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 font-semibold">{team.files?.length || 0} file tersimpan</span>
                    {isStorageFull ? (
                      <span className="text-[10px] font-black text-red-600 dark:text-red-400">⛔ Penyimpanan Penuh</span>
                    ) : (
                      <span className="text-[10px] text-zinc-400 font-semibold">
                        Sisa: {((MAX_TEAM_STORAGE - usedBytes) / 1048576).toFixed(1)} MB
                      </span>
                    )}
                  </div>
                  {isStorageFull && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-2.5">
                      <p className="text-[11px] font-bold text-red-600 dark:text-red-400">
                        🚫 Kapasitas 15 MB telah tercapai. Hapus beberapa file untuk dapat mengunggah file baru.
                      </p>
                    </div>
                  )}
                </div>

                {(!team.files || team.files.length === 0) ? (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 text-center flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/30 flex items-center justify-center">
                      <FileText className="w-7 h-7 text-violet-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Belum Ada File Berbagi</h4>
                      <p className="text-[11px] text-zinc-450 mt-1 max-w-xs leading-relaxed font-semibold">
                        {canUpload
                          ? "Bagikan dokumen penting, wireframe, atau berkas pendukung pekerjaan di tim ini."
                          : "Belum ada file yang diunggah anggota tim."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-2.5">
                    {/* Viewer notice */}
                    {!canUpload && (
                      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 mb-3 flex items-center gap-2.5">
                        <span className="text-amber-500 text-sm">⚠️</span>
                        <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                          Sebagai Viewer, Anda hanya bisa melihat daftar file. Unggah dan unduh file memerlukan role Owner, Admin, atau Member.
                        </p>
                      </div>
                    )}

                    {team.files.map((file) => {
                      const icon = getFileIcon(file.name)
                      const isFileOwner = currentUser?.id === file.uploaderId
                      const canDeleteFile = isTeamOwner || isFileOwner

                      return (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-850 rounded-2xl hover:border-zinc-200 dark:hover:border-zinc-800 transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-11 h-11 rounded-xl ${icon.bg} ${icon.color} flex items-center justify-center font-black text-[10px] flex-shrink-0`}>
                              {icon.label}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-zinc-900 dark:text-white leading-snug truncate max-w-[200px]">{file.name}</h4>
                              <div className="flex items-center gap-2.5 text-[10px] text-zinc-450 dark:text-zinc-400 mt-0.5 font-medium flex-wrap">
                                <span>{file.size}</span>
                                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                                <span>Oleh: <span className="font-bold text-zinc-600 dark:text-zinc-300">{file.uploader}</span></span>
                                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                                <span>{file.date}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                            {/* Download button */}
                            {canDownload ? (
                              <button
                                onClick={() => handleDownloadFile(file)}
                                title="Unduh file"
                                className="flex items-center gap-1 text-[10px] font-bold text-violet-600 hover:text-violet-700 px-2.5 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/30 dark:hover:bg-violet-950/50 border border-violet-200 dark:border-violet-900/50 transition-colors"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                <span>Unduh</span>
                              </button>
                            ) : (
                              <span className="text-[10px] font-semibold text-zinc-400 px-2 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                                Terkunci
                              </span>
                            )}

                            {/* Delete button — only uploader or team owner */}
                            {canDeleteFile && (
                              <button
                                onClick={() => deleteTeamFile(team.id, file.id)}
                                title="Hapus file"
                                className="text-[10px] font-bold text-red-500 hover:text-red-600 px-2.5 py-1.5 rounded-xl bg-red-500/5 hover:bg-red-500/15 border border-red-500/15 transition-colors"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            )
          })()}
        </AnimatePresence>
      </div>

      {/* Member Creation Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Undang Rekan Tim</h3>
              <button
                onClick={() => setShowMemberModal(false)}
                className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleAddMemberSubmit} className="space-y-4">
              <div className="space-y-1.5 relative">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Nama Rekan</label>
                <input
                  type="text"
                  placeholder="Cari berdasarkan nama, username, atau email..."
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                  required
                  autoComplete="off"
                />

                {newMemberName.trim().length >= 2 && (
                  <div className="absolute top-[68px] left-0 w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl z-50 overflow-hidden p-2">
                    {isSearchingUser ? (
                      <p className="text-xs text-zinc-450 p-3 font-semibold">Mencari pengguna...</p>
                    ) : userSuggestions.length === 0 ? (
                      <p className="text-xs text-zinc-450 p-3 font-semibold">Pengguna tidak ditemukan</p>
                    ) : (
                      <div className="divide-y divide-zinc-100 dark:divide-zinc-850">
                        {userSuggestions.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setNewMemberName(u.username)
                              setUserSuggestions([])
                            }}
                            className="w-full text-left px-3 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-950 flex items-center gap-3 transition-colors rounded-xl"
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center font-bold text-xs text-white overflow-hidden shadow-sm">
                              {u.avatar && (u.avatar.startsWith("/") || u.avatar.startsWith("http")) ? (
                                <img src={u.avatar} alt={u.name || u.username} className="w-full h-full object-cover" />
                              ) : (
                                u.avatar || (u.name || u.username).slice(0, 1).toUpperCase()
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">{u.name || u.username}</p>
                              <p className="text-[10px] text-zinc-450">@{u.username}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Pilih Role</label>
                <select
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value as "Admin" | "Member" | "Viewer")}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                >
                  <option value="Admin">Admin (Bisa mengedit proyek & member)</option>
                  <option value="Member">Member (Bisa mengedit tugas & file)</option>
                  <option value="Viewer">Viewer (Lihat-saja)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!newMemberName.trim()}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
              >
                Kirim Undangan Tim
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Project Creation Modal */}

      {/* Task Creation Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-zinc-900 dark:text-white">Buat Tugas Baru</h3>
              <button
                onClick={() => setShowTaskModal(false)}
                className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
              >
                Tutup
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Judul Tugas</label>
                <input
                  type="text"
                  placeholder="Masukkan judul tugas..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Deskripsi</label>
                <textarea
                  placeholder="Masukkan rincian tugas..."
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4.5 py-3 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Prioritas</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tenggat Waktu</label>
                  <input
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Penanggung Jawab (Assignee)</label>
                <select
                  value={newTaskAssigneeId}
                  onChange={(e) => setNewTaskAssigneeId(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-3 text-xs font-medium text-zinc-850 dark:text-white outline-none transition-colors"
                  required
                >
                  <option value="">Pilih Penanggung Jawab...</option>
                  {team.members.map((m) => (
                    <option key={m.userId} value={m.userId}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Daftar Ceklis Subtask</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Tambah item subtask..."
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    className="flex-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-850 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubtaskItem}
                    className="bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-xl px-4 py-2.5 text-xs font-bold transition-all border border-zinc-200 dark:border-zinc-850"
                  >
                    Tambah
                  </button>
                </div>

                {taskChecklist.length > 0 && (
                  <div className="bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-150 dark:border-zinc-850 rounded-2xl p-3.5 space-y-2 max-h-36 overflow-y-auto">
                    {taskChecklist.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        <span className="truncate max-w-[200px]">{item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubtaskItem(idx)}
                          className="text-[10px] font-bold text-red-500 hover:text-red-400"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!newTaskTitle.trim()}
                className="w-full nx-btn-primary-solid disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md"
              >
                Buat Tugas Tim
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Task Detail & Checklist Modal */}
      {selectedTask && (() => {
        const isOwner = currentUser?.id === team.ownerId || currentUser?.id === selectedTask.userId
        const isAssignee = currentUser?.id === selectedTask.assigneeId
        const canEditProgress = isAssignee || (!selectedTask.assigneeId && isOwner)

        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
              
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wide ${
                    selectedTask.priority === "HIGH" || selectedTask.priority === "URGENT"
                      ? "bg-red-500/10 border border-red-500/20 text-red-500" 
                      : selectedTask.priority === "MEDIUM" 
                      ? "bg-amber-500/10 border border-amber-500/20 text-amber-500" 
                      : "bg-zinc-500/10 border border-zinc-500/20 text-zinc-500"
                  }`}>
                    {selectedTask.priority}
                  </span>
                  {isOwner && !isEditingTask && (
                    <button
                      onClick={handleStartEditTask}
                      className="text-[10px] font-bold text-violet-650 hover:underline"
                    >
                      Edit Rincian
                    </button>
                  )}
                </div>
                <button
                  onClick={() => {
                    setSelectedTask(null)
                    setIsEditingTask(false)
                  }}
                  className="text-xs font-bold text-zinc-450 hover:text-zinc-650"
                >
                  Tutup
                </button>
              </div>

              {/* Editing Mode */}
              {isEditingTask ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Judul Tugas</label>
                    <input
                      type="text"
                      value={editTaskTitle}
                      onChange={(e) => setEditTaskTitle(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Deskripsi</label>
                    <textarea
                      value={editTaskDesc}
                      onChange={(e) => setEditTaskDesc(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors h-16 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Prioritas</label>
                      <select
                        value={editTaskPriority}
                        onChange={(e) => setEditTaskPriority(e.target.value as any)}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors"
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                        <option value="URGENT">URGENT</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Tenggat Waktu</label>
                      <input
                        type="date"
                        value={editTaskDueDate}
                        onChange={(e) => setEditTaskDueDate(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-450">Penanggung Jawab</label>
                    <select
                      value={editTaskAssigneeId}
                      onChange={(e) => setEditTaskAssigneeId(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-800 dark:text-white outline-none transition-colors"
                    >
                      <option value="">Pilih Penanggung Jawab...</option>
                      {team.members.map((m) => (
                        <option key={m.userId} value={m.userId}>{m.name} ({m.role})</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSaveEditTask}
                      disabled={!editTaskTitle.trim()}
                      className="flex-1 bg-violet-600 hover:bg-violet-750 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-sm disabled:bg-zinc-200"
                    >
                      Simpan Rincian
                    </button>
                    <button
                      onClick={() => setIsEditingTask(false)}
                      className="bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-xl px-4 py-2.5 text-xs font-bold transition-all border border-zinc-200 dark:border-zinc-850"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                /* Static view mode */
                <>
                  <div>
                    <h3 className="text-base font-black text-zinc-900 dark:text-white leading-tight">{selectedTask.title}</h3>
                    {selectedTask.description && (
                      <p className="text-xs font-semibold text-zinc-450 mt-1">{selectedTask.description}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-y border-zinc-100 dark:border-zinc-850 py-3.5 text-xs">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Penanggung Jawab</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-600 to-indigo-650 flex items-center justify-center text-white font-extrabold text-[9px] overflow-hidden">
                          {selectedTask.assignee?.avatar && (selectedTask.assignee.avatar.startsWith("/") || selectedTask.assignee.avatar.startsWith("http")) ? (
                            <img src={selectedTask.assignee.avatar} alt="Avatar" className="w-full h-full object-cover" />
                          ) : (
                            selectedTask.assignee?.avatar || selectedTask.assignee?.name?.slice(0, 1).toUpperCase() || "?"
                          )}
                        </div>
                        <span className="font-bold text-zinc-800 dark:text-zinc-200">{selectedTask.assignee?.name || selectedTask.assignee?.username || "Belum Ditugaskan"}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Batas Waktu</p>
                      <p className="font-bold text-zinc-800 dark:text-zinc-200 mt-1">{selectedTask.dueDate.split("T")[0]}</p>
                    </div>
                  </div>
                </>
              )}

              {/* Progress and Checklist Section */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-zinc-900 dark:text-white">Ceklis Subtask Tim</h4>
                  {(() => {
                    const total = selectedTask.checklist ? selectedTask.checklist.length : 0
                    const done = selectedTask.checklist ? selectedTask.checklist.filter((c: any) => c.isDone).length : 0
                    const pct = total > 0 ? Math.round((done / total) * 100) : (selectedTask.status === "DONE" ? 100 : 0)
                    return <span className="text-[10px] font-bold text-violet-600">{pct}% selesai ({done}/{total})</span>
                  })()}
                </div>

                {(() => {
                  const total = selectedTask.checklist ? selectedTask.checklist.length : 0
                  const done = selectedTask.checklist ? selectedTask.checklist.filter((c: any) => c.isDone).length : 0
                  const pct = total > 0 ? Math.round((done / total) * 100) : (selectedTask.status === "DONE" ? 100 : 0)
                  return (
                    <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )
                })()}

                {/* Subtasks checklist items */}
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {!selectedTask.checklist || selectedTask.checklist.length === 0 ? (
                    <p className="text-[11px] text-zinc-450 font-semibold py-2">Belum ada item ceklis di tugas ini.</p>
                  ) : (
                    selectedTask.checklist.map((item: any, idx: number) => (
                      <label 
                        key={item.id || idx} 
                        className={`flex items-center gap-2.5 p-2 border rounded-xl transition-colors ${
                          canEditProgress 
                            ? "bg-zinc-50 dark:bg-zinc-950/60 border-zinc-150 dark:border-zinc-850 cursor-pointer hover:bg-zinc-100/50" 
                            : "bg-zinc-50/40 dark:bg-zinc-950/20 border-zinc-100 dark:border-zinc-900 cursor-not-allowed opacity-75"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={item.isDone}
                          disabled={!canEditProgress}
                          onChange={() => handleToggleChecklistItem(idx)}
                          className="rounded border-zinc-300 dark:border-zinc-800 text-violet-600 focus:ring-violet-500 w-4 h-4 cursor-pointer disabled:cursor-not-allowed"
                        />
                        <span className={`text-xs font-semibold ${item.isDone ? "line-through text-zinc-400" : "text-zinc-700 dark:text-zinc-300"}`}>
                          {item.title}
                        </span>
                      </label>
                    ))
                  )}
                </div>

                {/* Add new subtask */}
                {canEditProgress ? (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Tambah subtask baru..."
                      value={newDetailSubtaskTitle}
                      onChange={(e) => setNewDetailSubtaskTitle(e.target.value)}
                      className="flex-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:border-violet-500 rounded-xl px-4 py-2 text-xs font-medium text-zinc-800 dark:text-white placeholder-zinc-400 outline-none transition-colors"
                    />
                    <button
                      onClick={handleAddDetailSubtask}
                      className="bg-violet-600 hover:bg-violet-750 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm"
                    >
                      Tambah
                    </button>
                  </div>
                ) : (
                  <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-2.5 rounded-xl text-[10px] font-bold">
                    Hanya penanggung jawab (Assignee) tugas ini yang dapat merubah progres & subtask.
                  </div>
                )}
              </div>

              {/* Footer status buttons */}
              <div className="flex items-center justify-between pt-3.5 border-t border-zinc-100 dark:border-zinc-850">
                {canEditProgress ? (
                  <button
                    onClick={handleToggleTaskStatus}
                    className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                      selectedTask.status === "DONE"
                        ? "bg-zinc-50 dark:bg-zinc-950 border-zinc-250 dark:border-zinc-850 text-zinc-650 dark:text-zinc-350"
                        : "bg-emerald-600 hover:bg-emerald-700 border-transparent text-white shadow-sm"
                    }`}
                  >
                    {selectedTask.status === "DONE" ? "Tandai Belum Selesai" : "Selesaikan Tugas"}
                  </button>
                ) : (
                  <span className="text-[10px] font-bold text-zinc-400">
                    Status: {selectedTask.status === "DONE" ? "Selesai" : "Sedang Berjalan"}
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
