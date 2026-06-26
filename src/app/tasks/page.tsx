"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { toPng } from "html-to-image"
import TaskShareCard from "@/components/TaskShareCard"
import {
  ListTodo, KanbanSquare, Plus, X, Search, Calendar, FolderDot,
  CheckCircle2, Trash2, Filter, MoreVertical, Copy, FolderKanban,
  Sparkles, Edit2, AlertTriangle, Check, Send,
  Play, Pause, Square, Flame, Zap, Clock, Trophy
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

const compressAndSetImage = (file: File, callback: (base64: string) => void) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new globalThis.Image()
    img.onload = () => {
      const canvas = document.createElement("canvas")
      const MAX_WIDTH = 400
      const MAX_HEIGHT = 400
      let width = img.width
      let height = img.height

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width
          width = MAX_WIDTH
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height
          height = MAX_HEIGHT
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.7)
        callback(dataUrl)
      }
    }
    img.src = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

interface TaskShareItem {
  id: string
  dateStr: string
  focusMinutes: number
  completedCount: number
  totalCount: number
  score: number
  streak: number
  quote: string
  imageUrl: string
  timestamp: string
}

export default function TasksPage() {
  const { 
    tasks, projects, addTask, updateTask, updateTaskStatus, 
    deleteTask, duplicateTask, convertTaskToProject, logAIFeedback, addActivityLog,
    verifyAIQuota, incrementAIUsage
  } = useApp()

  console.log('[TASKS] Page mounted', { tasksCount: tasks?.length, projectsCount: projects?.length })

  const [viewMode, setViewMode] = useState<"board" | "list">("board")

  // Focus & Productivity states
  const [focusMinutesToday, setFocusMinutesToday] = useState(0)
  const [focusDuration, setFocusDuration] = useState(25) // in minutes
  const [breakDuration, setBreakDuration] = useState(5) // in minutes
  const [pomodoroCycleMode, setPomodoroCycleMode] = useState<"focus" | "break">("focus")
  const [timerSeconds, setTimerSeconds] = useState(1500) // 25 minutes default (Pomodoro)
  const [timerActive, setTimerActive] = useState(false)
  const [timerPaused, setTimerPaused] = useState(false)
  const [timerMode, setTimerMode] = useState<"pomodoro" | "stopwatch">("pomodoro")

  // Tasks Share Modal States
  const [recentShares, setRecentShares] = useState<TaskShareItem[]>([])
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareFormat, setShareFormat] = useState<"story" | "feed">("story")
  const [shareQuote, setShareQuote] = useState("Disiplin harian melahirkan kebebasan masa depan.")
  const [shareImage, setShareImage] = useState("")
  const [isDownloading, setIsDownloading] = useState(false)

  const getIndonesianDate = () => {
    return new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    })
  }

  // Load focus minutes and recent shares on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const todayStr = new Date().toISOString().split("T")[0]
      const savedMinutes = localStorage.getItem(`focus_minutes_${todayStr}`)
      if (savedMinutes) {
        setFocusMinutesToday(parseInt(savedMinutes, 10))
      }

      const savedFocus = localStorage.getItem("pomodoro_focus_duration")
      const savedBreak = localStorage.getItem("pomodoro_break_duration")
      let initialFocus = 25
      if (savedFocus) {
        initialFocus = parseInt(savedFocus, 10)
        setFocusDuration(initialFocus)
      }
      if (savedBreak) {
        setBreakDuration(parseInt(savedBreak, 10))
      }
      setTimerSeconds(initialFocus * 60)

      const savedShares = localStorage.getItem("recent_shares_tasks")
      if (savedShares) {
        try {
          setRecentShares(JSON.parse(savedShares))
        } catch (e) {
          console.error("[JSON_PARSE] Failed to parse recent shares tasks", { error: e, rawPreview: savedShares?.substring(0, 200) })
        }
      }
    }
  }, [])

  const handleDownloadTaskShare = async () => {
    const element = document.getElementById(`export-task-${shareFormat}`)
    if (!element) return

    setIsDownloading(true)
    try {
      const dataUrl = await toPng(element, {
        width: 1080,
        height: shareFormat === "story" ? 1920 : 1350,
        pixelRatio: 1
      })
      
      const link = document.createElement("a")
      link.download = `Productivity_${shareFormat}_${new Date().toISOString().split("T")[0]}.png`
      link.href = dataUrl
      link.click()

      // Save to recent shares list
      const newShare = {
        id: `sh-${Date.now()}`,
        dateStr: getIndonesianDate(),
        focusMinutes: focusMinutesToday,
        completedCount: completedTasksCount,
        totalCount: totalTasksCount,
        score: productivityScore,
        streak: 3, // Mocked streak
        quote: shareQuote,
        imageUrl: shareImage,
        timestamp: new Date().toLocaleString("id-ID", { hour12: false })
      }

      setRecentShares((prev) => {
        const updated = [newShare, ...prev].slice(0, 10)
        if (typeof window !== "undefined") {
          localStorage.setItem("recent_shares_tasks", JSON.stringify(updated))
        }
        return updated
      })

      addActivityLog({
        id: `act-share-task-${Date.now()}`,
        type: "TASK",
        title: "Sertifikat Produktivitas Dibagikan",
        description: `Mengekspor kartu produktif harian format ${shareFormat}.`,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      console.error("Failed to export productivity card", error)
    } finally {
      setIsDownloading(false)
    }
  }

  const handleOpenPastShare = (share: TaskShareItem) => {
    setShareQuote(share.quote || "")
    setShareImage(share.imageUrl || "")
    setShareFormat("story")
    setShowShareModal(true)
  }

  // Timer Tick effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (timerActive && !timerPaused) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (timerMode === "pomodoro") {
            if (prev <= 1) {
              try {
                const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-200.wav")
                audio.play().catch(() => {})
              } catch {}

              if (pomodoroCycleMode === "focus") {
                // Focus finished -> transition to break
                setFocusMinutesToday((m) => {
                  const nextVal = m + focusDuration
                  if (typeof window !== "undefined") {
                    const todayStr = new Date().toISOString().split("T")[0]
                    localStorage.setItem(`focus_minutes_${todayStr}`, nextVal.toString())
                  }
                  return nextVal
                })

                addActivityLog({
                  id: `act-pomodoro-focus-done-${Date.now()}`,
                  type: "TASK",
                  title: "Sesi Fokus Selesai",
                  description: `Menyelesaikan ${focusDuration} menit sesi fokus.`,
                  timestamp: new Date().toISOString()
                })

                setPomodoroCycleMode("break")
                alert(`Sesi fokus selesai! Sesi istirahat selama ${breakDuration} menit akan dimulai.`)
                return breakDuration * 60
              } else {
                // Break finished -> transition back to focus
                addActivityLog({
                  id: `act-pomodoro-break-done-${Date.now()}`,
                  type: "TASK",
                  title: "Sesi Istirahat Selesai",
                  description: `Menyelesaikan ${breakDuration} menit sesi istirahat.`,
                  timestamp: new Date().toISOString()
                })

                setPomodoroCycleMode("focus")
                alert(`Waktu istirahat selesai! Sesi fokus berikutnya selama ${focusDuration} menit akan dimulai.`)
                return focusDuration * 60
              }
            }
            return prev - 1
          } else {
            return prev + 1
          }
        })
      }, 1000)
    } else {
      if (interval) clearInterval(interval)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [timerActive, timerPaused, timerMode, pomodoroCycleMode, focusDuration, breakDuration, addActivityLog])

  // Log manual focus minutes
  const handleQuickLogFocus = (mins: number) => {
    setFocusMinutesToday((m) => {
      const nextVal = m + mins
      if (typeof window !== "undefined") {
        const todayStr = new Date().toISOString().split("T")[0]
        localStorage.setItem(`focus_minutes_${todayStr}`, nextVal.toString())
      }
      return nextVal
    })

    addActivityLog({
      id: `act-manual-focus-${Date.now()}`,
      type: "TASK",
      title: "Focus Time Ditambahkan",
      description: `Menambahkan manual ${mins} menit waktu produktif.`,
      timestamp: new Date().toISOString()
    })
  };

  // Terminate/Finish Stopwatch focus session
  const handleStopwatchFinish = () => {
    const minutes = Math.max(1, Math.round(timerSeconds / 60))
    setFocusMinutesToday((m) => {
      const nextVal = m + minutes
      if (typeof window !== "undefined") {
        const todayStr = new Date().toISOString().split("T")[0]
        localStorage.setItem(`focus_minutes_${todayStr}`, nextVal.toString())
      }
      return nextVal
    })

    addActivityLog({
      id: `act-stopwatch-done-${Date.now()}`,
      type: "TASK",
      title: "Sesi Fokus Stopwatch Selesai",
      description: `Menyelesaikan ${minutes} menit fokus bebas.`,
      timestamp: new Date().toISOString()
    })

    setTimerActive(false)
    setTimerPaused(false)
    setTimerSeconds(0)
  };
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
    if (!verifyAIQuota("task_breakdown")) return

    incrementAIUsage("task_breakdown")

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

  // Helper calculations for productivity dashboard
  const completedTasksCount = tasks.filter(t => t.status === "Done").length
  const totalTasksCount = tasks.length
  const dailyFocusProgress = Math.min(100, (focusMinutesToday / 240) * 100)
  
  const productivityScore = Math.min(100, Math.round((focusMinutesToday / 240) * 60 + (totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 40 : 0)))

  let aiMotivation = "Mulai sesi fokus pertama Anda hari ini untuk membangun kebiasaan produktif!"
  if (focusMinutesToday > 0 && focusMinutesToday < 60) {
    aiMotivation = "Kerja bagus untuk awal hari! Yuk, fokus 30 menit lagi untuk mencapai target minimal."
  } else if (focusMinutesToday >= 60 && focusMinutesToday < 180) {
    aiMotivation = "Luar biasa! Konsentrasi Anda sangat baik hari ini. Pertahankan ritme ini."
  } else if (focusMinutesToday >= 185) {
    aiMotivation = "Status: Ultra Fokus! Anda telah melampaui rata-rata waktu produktif harian. Istirahat sejenak ya!"
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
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
            className="flex items-center gap-2 nx-btn-primary-solid text-primary-foreground px-4 py-2.5 rounded-xl text-xs font-black active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Task</span>
          </button>
        </div>
      </div>
 
      {/* PERSONAL PRODUCTIVITY & FOCUS CENTER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. LIVE FOCUS TIMER (POMODORO / STOPWATCH) */}
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 text-white rounded-3xl p-5 relative overflow-hidden shadow-xl flex flex-col justify-between">
          <div className="absolute inset-0 bg-radial-gradient(circle at 80% 20%, #7c3aed15, transparent 60%) pointer-events-none" />
          
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[10px] font-black tracking-widest uppercase bg-violet-500/10 text-violet-400 border border-violet-550/20 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Sesi Fokus Aktif
            </span>
            
            <div className="flex bg-zinc-800/80 rounded-lg p-0.5 text-[9px] font-bold">
              <button
                type="button"
                onClick={() => {
                  if (timerActive) return
                  setTimerMode("pomodoro")
                  setTimerSeconds(focusDuration * 60)
                }}
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${
                  timerMode === "pomodoro" 
                    ? "bg-violet-500 text-primary-foreground shadow" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Pomodoro
              </button>
              <button
                type="button"
                onClick={() => {
                  if (timerActive) return
                  setTimerMode("stopwatch")
                  setTimerSeconds(0)
                }}
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${
                  timerMode === "stopwatch" 
                    ? "bg-violet-500 text-primary-foreground shadow" 
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Stopwatch
              </button>
            </div>
          </div>
          
          <div className="relative z-10 flex flex-col items-center justify-center py-4">
            {/* Timer Dial Display */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" stroke="#1c1c1f" strokeWidth="6" fill="transparent" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="45" 
                  stroke={pomodoroCycleMode === "break" && timerMode === "pomodoro" ? "#10b981" : "#a78bfa"} 
                  strokeWidth="6" 
                  fill="transparent" 
                  strokeDasharray={2 * Math.PI * 45}
                  strokeDashoffset={
                    timerMode === "pomodoro"
                      ? (2 * Math.PI * 45) - (timerSeconds / (pomodoroCycleMode === "focus" ? focusDuration * 60 : breakDuration * 60)) * (2 * Math.PI * 45)
                      : (2 * Math.PI * 45) - (Math.min(3600, timerSeconds) / 3600) * (2 * Math.PI * 45)
                  }
                  strokeLinecap="round"
                  style={{
                    filter: pomodoroCycleMode === "break" && timerMode === "pomodoro" ? "drop-shadow(0 0 6px #10b98130)" : "drop-shadow(0 0 6px #a78bfa30)",
                    transition: "stroke-dashoffset 1s linear"
                  }}
                />
              </svg>
              
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="font-mono text-3xl font-black tracking-tight text-white">
                  {formatTime(timerSeconds)}
                </span>
                <span className="text-[7px] font-black uppercase tracking-widest text-zinc-500 mt-0.5">
                  {timerActive 
                    ? (timerPaused ? "DIJEDA" : (pomodoroCycleMode === "break" ? "ISTIRAHAT" : "FOKUS...")) 
                    : "STANDBY"}
                </span>
              </div>
            </div>

            {/* Configurable Durations Inputs */}
            {timerMode === "pomodoro" && !timerActive && (
              <div className="flex items-center gap-3 mt-3 bg-zinc-900/50 p-2.5 rounded-2xl border border-zinc-800/80 text-[10px] text-zinc-450 w-full relative z-20">
                <div className="flex-1 flex flex-col gap-1.5">
                  <span className="font-black text-[8px] uppercase tracking-wider text-zinc-500 text-left">Fokus (Min)</span>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={focusDuration}
                    onChange={(e) => {
                      const val = Math.max(1, parseInt(e.target.value, 10) || 25)
                      setFocusDuration(val)
                      setTimerSeconds(val * 60)
                      if (typeof window !== "undefined") {
                        localStorage.setItem("pomodoro_focus_duration", val.toString())
                      }
                    }}
                    className="bg-zinc-955 border border-zinc-800 rounded-xl px-2 py-1.5 text-white font-mono text-center focus:outline-none focus:border-violet-500 w-full font-bold"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1.5">
                  <span className="font-black text-[8px] uppercase tracking-wider text-zinc-500 text-left">Break (Min)</span>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={breakDuration}
                    onChange={(e) => {
                      const val = Math.max(1, parseInt(e.target.value, 10) || 5)
                      setBreakDuration(val)
                      if (typeof window !== "undefined") {
                        localStorage.setItem("pomodoro_break_duration", val.toString())
                      }
                    }}
                    className="bg-zinc-955 border border-zinc-800 rounded-xl px-2 py-1.5 text-white font-mono text-center focus:outline-none focus:border-violet-500 w-full font-bold"
                  />
                </div>
              </div>
            )}
            
            {/* Controls */}
            <div className="flex items-center gap-2 mt-4 relative z-10">
              {!timerActive ? (
                <button
                  type="button"
                  onClick={() => {
                    setTimerActive(true)
                    setTimerPaused(false)
                  }}
                  className="nx-btn-primary-solid text-primary-foreground rounded-xl px-4 py-2 text-xs font-black transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Mulai Sesi
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setTimerPaused(!timerPaused)}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl px-3 py-2 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    {timerPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
                    <span>{timerPaused ? "Lanjutkan" : "Jeda"}</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      if (timerMode === "stopwatch") {
                        handleStopwatchFinish()
                      } else {
                        setTimerActive(false)
                        setTimerPaused(false)
                        setPomodoroCycleMode("focus")
                        setTimerSeconds(focusDuration * 60)
                      }
                    }}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl px-3 py-2 text-xs font-black transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>{timerMode === "stopwatch" ? "Selesai" : "Batal"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
          
          {/* Quick Manual Log */}
          <div className="relative z-10 border-t border-zinc-800/60 pt-3 mt-1 flex flex-col gap-1.5">
            <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block text-center">Log Waktu Produktif Manual</span>
            <div className="grid grid-cols-3 gap-1">
              {[15, 30, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleQuickLogFocus(m)}
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg py-1 text-[9px] font-extrabold border border-zinc-805 cursor-pointer transition-colors"
                >
                  +{m}m
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* 2. TODAY'S PRODUCTIVITY METRICS */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-550 uppercase tracking-wider">Capaian Hari Ini</span>
              <span className="text-[8px] text-zinc-450 dark:text-zinc-500 font-bold mt-0.5">{getIndonesianDate()}</span>
            </div>
            
            <div className="flex items-center gap-1 text-[9px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Skor: {productivityScore}/100</span>
            </div>
          </div>
          
          <div className="py-3.5 space-y-4">
            {/* Focus time bar */}
            <div className="space-y-1.5 text-left">
              <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-violet-500" />
                  Waktu Fokus Produktif
                </span>
                <span className="font-extrabold text-zinc-800 dark:text-white">{focusMinutesToday} / 240 Menit</span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-955 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-violet-550 to-indigo-650 h-full rounded-full transition-all duration-500 shadow-[0_0_10px_#8b5cf630]"
                  style={{ width: `${dailyFocusProgress}%` }}
                />
              </div>
            </div>
            
            {/* Completed Tasks bar */}
            <div className="space-y-1.5 text-left">
              <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-505" />
                  Penyelesaian Tugas
                </span>
                <span className="font-extrabold text-zinc-800 dark:text-white">
                  {completedTasksCount} / {totalTasksCount} Selesai
                </span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-955 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
          
          {/* AI Motivational block */}
          <div className="space-y-3">
            <div className="bg-violet-500/5 border border-violet-550/15 rounded-2xl p-3 flex gap-2 text-left">
              <Sparkles className="w-4 h-4 text-violet-500 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-[9px] font-semibold text-zinc-650 dark:text-zinc-355 leading-relaxed">
                <span className="font-black text-violet-650 dark:text-violet-400 block mb-0.5">Analisis Produktivitas AI</span>
                {aiMotivation}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="w-full flex items-center justify-center gap-2 nx-btn-primary-solid text-primary-foreground py-2.5 rounded-xl text-[10px] font-black active:scale-95 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Bagikan Sesi Produktif Hari Ini</span>
            </button>
          </div>
        </div>
        
        {/* 3. WEEKLY STREAK & CONSISTENCY */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
            <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Konsistensi Mingguan</span>
            
            <span className="text-[9px] font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md flex items-center gap-0.5">
              <Flame className="w-3.5 h-3.5 fill-current animate-pulse text-amber-500" />
              <span>3 Hari Beruntun</span>
            </span>
          </div>
          
          <div className="py-4 flex justify-between items-center">
            {[
              { day: "Sen", isToday: true, active: focusMinutesToday > 0 || completedTasksCount > 0 },
              { day: "Sel", isToday: false, active: false },
              { day: "Rab", isToday: false, active: false },
              { day: "Kam", isToday: false, active: false },
              { day: "Jum", isToday: false, active: false },
              { day: "Sab", isToday: false, active: true },
              { day: "Min", isToday: false, active: true },
            ].map((d, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <span className={`text-[8px] font-black uppercase ${d.isToday ? "text-violet-550 dark:text-violet-400" : "text-zinc-400"}`}>
                  {d.day}
                </span>
                
                <div 
                  className={`w-7.5 h-7.5 rounded-full flex items-center justify-center text-[9px] font-bold border transition-all ${
                    d.active
                      ? "bg-gradient-to-br from-violet-600 to-indigo-650 text-white border-transparent shadow-md shadow-violet-550/20"
                      : d.isToday
                      ? "border-violet-550 dark:border-violet-450 bg-violet-500/5 text-violet-550 dark:text-violet-405 ring-2 ring-violet-500/10 animate-pulse"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-400"
                  }`}
                >
                  {d.active ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    <span>{idx === 0 ? "22" : idx === 1 ? "23" : idx === 2 ? "24" : idx === 3 ? "25" : idx === 4 ? "26" : idx === 5 ? "20" : "21"}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* Motivation Quote */}
          <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-3 flex items-center gap-2.5 text-left">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-[9px] font-semibold text-zinc-550 dark:text-zinc-400 leading-relaxed">
              <span className="font-extrabold text-zinc-800 dark:text-white block">Tingkatkan Streak Anda</span>
              Selesaikan minimal 1 tugas atau log 15 menit fokus untuk mempertahankan api streak harian Anda!
            </div>
          </div>
        </div>
        
      </div>

      {/* RECENT SHARES */}
      {recentShares.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
            <div className="flex flex-col text-left">
              <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-550 uppercase tracking-wider">Recent Shares (Pamer Terakhir)</span>
              <span className="text-[8px] text-zinc-450 dark:text-zinc-500 font-bold mt-0.5">Daftar kartu produktif yang telah Anda bagikan/unduh</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recentShares.map((share) => (
              <button 
                key={share.id} 
                type="button"
                onClick={() => handleOpenPastShare(share)}
                className="bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-850 rounded-2xl p-3 cursor-pointer hover:border-violet-500/50 hover:shadow-lg transition-all text-left flex flex-col justify-between group relative overflow-hidden h-40 w-full"
              >
                {/* Mini background image preview if exists */}
                {share.imageUrl && (
                  <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <img src={share.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                
                <div className="relative z-10 space-y-1">
                  <span className="text-[7px] font-black uppercase text-violet-550 block">{share.dateStr}</span>
                  <span className="text-[9px] font-bold text-zinc-800 dark:text-zinc-200 line-clamp-2 italic leading-relaxed">&ldquo;{share.quote}&rdquo;</span>
                </div>
                
                <div className="relative z-10 border-t border-zinc-200 dark:border-zinc-800/80 pt-2 mt-2 flex justify-between items-center text-[8px] font-bold text-zinc-500 w-full">
                  <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" /> {share.focusMinutes}m</span>
                  <span className="flex items-center gap-0.5"><CheckCircle2 className="w-2.5 h-2.5" /> {share.completedCount}/{share.totalCount}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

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
              {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Tasks project filter dropdown', { count: projects.length }); return null })()}
              {projects.map((p, idx) => {
                if (typeof console !== 'undefined') console.log('[RENDER] ProjectOption', { index: idx, id: p?.id, title: p?.title })
                return <option key={p?.id || idx} value={p?.id || ''}>{p?.title || '—'}</option>
              })}
            </select>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      {viewMode === "board" ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
          {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Tasks kanban statuses', { count: filteredTasks.length }); return null })()}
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
                  {(() => { if (typeof console !== 'undefined') console.log('[RENDER] Kanban tasks', { status, count: statusTasks.length }); return null })()}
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
                    className="px-4 py-2.5 nx-btn-primary nx-btn-primary-glow text-white rounded-xl font-extrabold transition-all"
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
                    className="px-4 py-2.5 nx-btn-primary-solid text-primary-foreground rounded-xl font-extrabold shadow-md transition-all cursor-pointer"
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
                  className="flex-1 py-2.5 nx-btn-primary-solid text-primary-foreground rounded-xl font-extrabold transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Sisipkan &amp; Simpan Umpan Balik AI
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRODUCTIVITY SHARE MODAL */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShareModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-4xl p-6 shadow-2xl z-10 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="absolute top-4 right-4 text-zinc-450 hover:text-zinc-650 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Column: Customizer Controls */}
              <div className="flex-1 space-y-4 text-xs text-left">
                <div>
                  <h3 className="text-base font-black text-zinc-955 dark:text-white">
                    Pamer Sesi Produktif
                  </h3>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold mt-1">
                    Sesuaikan quotes motivasi, upload dokumentasi, dan bagikan pencapaian fokus harian Anda ke IG Story atau WhatsApp Status.
                  </p>
                </div>

                {/* Select Layout Template */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-550">
                    Template Format
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setShareFormat("story")}
                      className={`py-2 px-3 rounded-xl border font-bold text-center transition-all cursor-pointer ${
                        shareFormat === "story"
                          ? "bg-violet-500 text-primary-foreground border-transparent shadow-md shadow-violet-550/15"
                          : "bg-zinc-50 dark:bg-zinc-955 border-zinc-250 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-850"
                      }`}
                    >
                      IG Story / WA Status (9:16)
                    </button>
                    <button
                      type="button"
                      onClick={() => setShareFormat("feed")}
                      className={`py-2 px-3 rounded-xl border font-bold text-center transition-all cursor-pointer ${
                        shareFormat === "feed"
                          ? "bg-violet-500 text-primary-foreground border-transparent shadow-md shadow-violet-550/15"
                          : "bg-zinc-50 dark:bg-zinc-955 border-zinc-250 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-850"
                      }`}
                    >
                      Feed / Post (4:5)
                    </button>
                  </div>
                </div>

                {/* Edit quote */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-550">
                    Quotes Perjuangan (Bisa Diedit)
                  </label>
                  <textarea
                    value={shareQuote}
                    onChange={(e) => setShareQuote(e.target.value)}
                    placeholder="Masukkan quotes penyemangat..."
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-955 border border-zinc-205 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 leading-relaxed"
                  />
                </div>

                {/* Image Upload */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-550">
                    Foto Dokumentasi Perjuangan (Upload dari HP/Laptop)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      id="share-image-upload"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          compressAndSetImage(file, (base64) => {
                            setShareImage(base64)
                          })
                        }
                      }}
                    />
                    <label
                      htmlFor="share-image-upload"
                      className="cursor-pointer bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-white border border-zinc-200 dark:border-zinc-700 px-4 py-2.5 rounded-xl font-bold transition-all text-center flex-1"
                    >
                      {shareImage ? "Ganti Foto" : "Pilih Foto Perjuangan"}
                    </label>
                    {shareImage && (
                      <button
                        type="button"
                        onClick={() => setShareImage("")}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 px-3 py-2.5 rounded-xl font-black transition-all cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShareModal(false)}
                    className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-white rounded-xl font-bold transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadTaskShare}
                    disabled={isDownloading}
                    className="flex-1 py-2.5 nx-btn-primary-solid text-primary-foreground rounded-xl font-extrabold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isDownloading ? (
                      <span>Mengekspor...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Unduh Kartu (PNG)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Live Card Preview */}
              <div className="w-full md:w-[320px] shrink-0 bg-zinc-955 rounded-2xl p-4 flex flex-col items-center justify-center border border-zinc-800 relative">
                <span className="absolute top-2 left-2 text-[8px] font-black uppercase tracking-widest text-zinc-550 bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded-full">
                  Pratinjau Kartu
                </span>
                <div className={`w-full max-w-[280px] ${shareFormat === 'story' ? 'aspect-[9/16]' : 'aspect-[4/5]'} overflow-hidden rounded-xl border border-zinc-850 shadow-inner flex flex-col justify-between`}>
                  <TaskShareCard
                    dateStr={getIndonesianDate()}
                    focusMinutes={focusMinutesToday}
                    completedCount={completedTasksCount}
                    totalCount={totalTasksCount}
                    score={productivityScore}
                    streak={3}
                    quote={shareQuote}
                    imageUrl={shareImage}
                    mode={shareFormat}
                    isExport={false}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Off-screen Export Divs */}
      <div className="absolute left-[-9999px] top-[-9999px]" style={{ pointerEvents: 'none' }}>
        <div id="export-task-story">
          <TaskShareCard
            dateStr={getIndonesianDate()}
            focusMinutes={focusMinutesToday}
            completedCount={completedTasksCount}
            totalCount={totalTasksCount}
            score={productivityScore}
            streak={3}
            quote={shareQuote}
            imageUrl={shareImage}
            mode="story"
            isExport={true}
          />
        </div>
        <div id="export-task-feed">
          <TaskShareCard
            dateStr={getIndonesianDate()}
            focusMinutes={focusMinutesToday}
            completedCount={completedTasksCount}
            totalCount={totalTasksCount}
            score={productivityScore}
            streak={3}
            quote={shareQuote}
            imageUrl={shareImage}
            mode="feed"
            isExport={true}
          />
        </div>
      </div>
    </div>
  )
}
