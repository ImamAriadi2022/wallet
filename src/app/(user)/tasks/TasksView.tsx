"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { toPng } from "html-to-image"
import TaskShareCard from "@/components/TaskShareCard"
import {
  ListTodo, KanbanSquare, Plus, X,
  CheckCircle2, FolderKanban,
  Sparkles, AlertTriangle, Send,
  Clock, TrendingUp, ArrowLeft
} from "lucide-react"
import { Task } from "@/types"
import TaskStats from "./components/TaskStats"
import TaskFilters from "./components/TaskFilters"
import TaskBoard from "./components/TaskBoard"
import TaskList from "./components/TaskList"
import TaskForm from "./components/TaskForm"
import TaskDetailModal from "./components/TaskDetailModal"

const priorities = ["HIGH", "MEDIUM", "LOW"] as const
const statuses = ["TODO", "IN_PROGRESS", "REVIEW", "DONE"] as const

const statusColors: Record<Task["status"], string> = {
  TODO: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25",
  IN_PROGRESS: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
  REVIEW: "bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25",
  DONE: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  CANCELLED: "bg-[var(--surface-secondary)] text-[var(--text-tertiary)] border-[var(--border)]",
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

export default function TasksView() {
  const { 
    tasks, projects, addTask, updateTask, updateTaskStatus, 
    deleteTask, duplicateTask, convertTaskToProject, addActivityLog, activities
  } = useApp()

  console.log('[TASKS] Page mounted', { tasksCount: tasks?.length, projectsCount: projects?.length })

  const [viewMode, setViewMode] = useState<"board" | "list" | "stats">("board")
  const [focusTarget, setFocusTarget] = useState<number>(240)
  const [focusResetTime, setFocusResetTime] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTarget = localStorage.getItem("pomodoro_daily_target_minutes")
      if (savedTarget) setFocusTarget(parseInt(savedTarget, 10))

      // Load today's reset timestamp
      const todayStr = new Date().toISOString().split("T")[0]
      const savedReset = localStorage.getItem(`focus_reset_time_${todayStr}`)
      if (savedReset) setFocusResetTime(savedReset)
    }
  }, [])

  const handleFocusTargetChange = (val: number) => {
    setFocusTarget(val)
    if (typeof window !== "undefined") {
      localStorage.setItem("pomodoro_daily_target_minutes", val.toString())
    }
  }

  const handleResetFocusTime = () => {
    const now = new Date().toISOString()
    const todayStr = now.split("T")[0]
    setFocusResetTime(now)
    if (typeof window !== "undefined") {
      localStorage.setItem(`focus_reset_time_${todayStr}`, now)
    }
  }

  // Dynamically calculate focus minutes today from activities database logs
  // Only count activities AFTER the last manual reset (if any)
  const focusMinutesToday = (() => {
    const todayStr = new Date().toISOString().split("T")[0] // YYYY-MM-DD
    let total = 0
    ;(activities || []).forEach((act) => {
      if (act.timestamp && act.timestamp.startsWith(todayStr)) {
        // Skip activities that happened before the reset time
        if (focusResetTime && act.timestamp <= focusResetTime) return
        if (
          act.title === "Sesi Fokus Selesai" ||
          act.title === "Focus Time Ditambahkan" ||
          act.title === "Sesi Fokus Stopwatch Selesai"
        ) {
          const match = act.description.match(/(\d+)\s+menit/)
          if (match) {
            total += parseInt(match[1], 10)
          }
        }
      }
    })
    return total
  })()

  // Focus & Productivity states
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
  const [quickAddStatus, setQuickAddStatus] = useState<Task["status"]>("TODO")
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [showEditModal, setShowEditModal] = useState<Task | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Task | null>(null)
  const [showConvertConfirm, setShowConvertConfirm] = useState<Task | null>(null)
  

  const [activeTaskMenu, setActiveTaskMenu] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [filterPriority, setFilterPriority] = useState<string>("ALL")
  const [filterProject, setFilterProject] = useState<string>("ALL")

  const selectedTask = selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) || null : null

  // Board progress calculations (active 4-column board)
  const boardTasks = tasks.filter((t) => t.status !== "CANCELLED")
  const boardDoneCount = boardTasks.filter((t) => t.status === "DONE").length
  const boardInProgressCount = boardTasks.filter((t) => t.status === "IN_PROGRESS").length
  const boardProgressPct = boardTasks.length > 0 ? Math.round((boardDoneCount / boardTasks.length) * 100) : 0

  // Filters logic
  const filteredTasks = boardTasks.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = filterPriority === "ALL" || t.priority === filterPriority
    const matchesProject =
      filterProject === "ALL" ||
      (filterProject === "NONE" ? !t.projectId : t.projectId === filterProject)

    return matchesSearch && matchesPriority && matchesProject
  })

  // Open Quick Add in a specific column
  const openQuickAdd = (status: Task["status"]) => {
    setQuickAddStatus(status)
    setShowAddModal(true)
  }

  // Open Edit Form
  const openEditModal = (task: Task) => {
    setShowEditModal(task)
    setActiveTaskMenu(null)
  }

  const handleAddFormSubmit = (values: {
    title: string
    description: string
    priority: Task["priority"]
    status: Task["status"]
    dueDate: string
    labels: string
    projectId: string
    checklist: { id: string; title: string; isDone: boolean }[]
  }) => {
    const labelArray = values.labels
      .split(",")
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    addTask({
      id: `tsk-${Date.now()}`,
      title: values.title,
      description: values.description,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate || new Date().toISOString().split("T")[0],
      labels: labelArray.map(l => ({ id: l, name: l, color: '#8b5cf6' })),
      projectId: values.projectId || undefined,
      checklist: values.checklist,
    })

    setShowAddModal(false)
  }

  const handleEditFormSubmit = (values: {
    title: string
    description: string
    priority: Task["priority"]
    status: Task["status"]
    dueDate: string
    labels: string
    projectId: string
    checklist: { id: string; title: string; isDone: boolean }[]
  }) => {
    if (!showEditModal) return

    const labelArray = values.labels
      .split(",")
      .map((l) => l.trim())
      .filter((l) => l.length > 0)

    updateTask(showEditModal.id, {
      title: values.title,
      description: values.description,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate,
      labels: labelArray.map(l => ({ id: l, name: l, color: '#8b5cf6' })),
      projectId: values.projectId || undefined,
      checklist: values.checklist,
    })

    setShowEditModal(null)
  }

  const handleChecklistChange = (
    taskId: string,
    nextChecklist: { id: string; title: string; isDone: boolean }[]
  ) => {
    updateTask(taskId, { checklist: nextChecklist })
  }

  const handlePriorityChange = (taskId: string, priority: Task["priority"]) => {
    updateTask(taskId, { priority })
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

  const getProjectName = (projId?: string) => {
    if (!projId) return ""
    return projects.find((p) => p.id === projId)?.name || ""
  }

  const getProjectColor = (projId?: string) => {
    if (!projId) return ""
    return projects.find((p) => p.id === projId)?.color || "#7c3aed"
  }

  // Helper calculations for productivity dashboard
  const completedTasksCount = (() => {
    const todayStr = new Date().toISOString().split("T")[0]
    return tasks.filter((t) => {
      const taskDueDate = t.dueDate ? t.dueDate.split("T")[0] : ""
      const isDueToday = taskDueDate === todayStr
      const isCompletedToday = t.status === "DONE" && t.updatedAt && t.updatedAt.startsWith(todayStr)
      return (isDueToday || isCompletedToday) && t.status === "DONE"
    }).length
  })()

  const totalTasksCount = (() => {
    const todayStr = new Date().toISOString().split("T")[0]
    return tasks.filter((t) => {
      const taskDueDate = t.dueDate ? t.dueDate.split("T")[0] : ""
      const isDueToday = taskDueDate === todayStr
      const isCompletedToday = t.status === "DONE" && t.updatedAt && t.updatedAt.startsWith(todayStr)
      return isDueToday || isCompletedToday
    }).length
  })()

  const dailyFocusProgress = Math.min(100, (focusMinutesToday / focusTarget) * 100)
  
  const productivityScore = Math.min(100, Math.round((focusMinutesToday / focusTarget) * 60 + (totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 40 : 0)))



  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen lg:min-h-0 bg-[var(--background)] pb-28 lg:pb-10">
      {/* Mobile / Tablet Sticky Header */}
      <div className="lg:hidden sticky top-0 z-20 px-4 py-3.5 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)] flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/workspace"
            className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">Tasks</h1>
            <p className="text-[12px] text-[var(--text-secondary)] leading-tight mt-0.5 truncate">Tugas harian &amp; timer fokus</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="nx-button-primary min-h-[36px] px-3 text-[12px] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Task</span>
        </button>
      </div>

      <div className="px-4 lg:px-0 space-y-6">
        {/* DESKTOP HEADER */}
        <div className="hidden lg:flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-[12px] bg-[var(--accent-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
              <ListTodo className="w-5 h-5 text-[var(--accent)]" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                Tasks Board
              </h2>
              <p className="text-[var(--text-secondary)] text-[13px] mt-0.5">
                Kelola tugas harian, checklist detail, dan progres dalam tampilan Kanban atau List.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Board Progress Ring (Camel Kanban reference) */}
            <div className="flex items-center gap-3.5 bg-[var(--surface)] border border-[var(--border)] rounded-full pl-2 pr-4 py-1.5 shadow-[var(--shadow-card)]">
              <div className="relative w-10 h-10 shrink-0">
                <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="16" fill="none" stroke="var(--border)" strokeWidth="3.5" />
                  <circle
                    cx="20"
                    cy="20"
                    r="16"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 16}
                    strokeDashoffset={2 * Math.PI * 16 * (1 - boardProgressPct / 100)}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-[var(--text-primary)] tabular-nums">
                  {boardProgressPct}%
                </span>
              </div>
              <div className="leading-tight">
                <p className="text-[11px] text-[var(--text-tertiary)]">Progres Board</p>
                <p className="text-[13px] font-semibold text-[var(--text-primary)] tabular-nums">
                  {boardDoneCount} / {boardTasks.length} tugas
                </p>
              </div>
              <div className="h-6 w-px bg-[var(--border)]" />
              <span className="text-[12px] font-medium text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
                {boardInProgressCount} dikerjakan
              </span>
            </div>

            <button
              onClick={() => openQuickAdd("TODO")}
              className="nx-button-primary min-h-[40px] px-4 text-[13px] whitespace-nowrap"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Tambah Task</span>
            </button>
          </div>
        </div>

      <div className="flex items-center gap-1 border-b border-[var(--border)] overflow-x-auto no-scrollbar">
        <button
          onClick={() => setViewMode("board")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
            viewMode === "board"
              ? "border-[var(--accent)] text-[var(--accent)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <KanbanSquare className="w-4 h-4" strokeWidth={1.75} />
          <span>Board</span>
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
            viewMode === "list"
              ? "border-[var(--accent)] text-[var(--accent)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <ListTodo className="w-4 h-4" strokeWidth={1.75} />
          <span>List</span>
        </button>
        <button
          onClick={() => setViewMode("stats")}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
            viewMode === "stats"
              ? "border-[var(--accent)] text-[var(--accent)]"
              : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          <TrendingUp className="w-4 h-4" strokeWidth={1.75} />
          <span>Statistik &amp; Timer</span>
        </button>
      </div>

      {viewMode === "board" && (
        <div className="space-y-4">
          <TaskFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterPriority={filterPriority}
            onPriorityChange={setFilterPriority}
            filterProject={filterProject}
            onProjectChange={setFilterProject}
            projects={projects}
          />

          <TaskBoard
            filteredTasks={filteredTasks}
            statuses={statuses}
            activeMenuId={activeTaskMenu}
            onToggleMenu={setActiveTaskMenu}
            onOpenDetail={(task) => setSelectedTaskId(task.id)}
            onOpenEdit={openEditModal}
            onQuickAdd={openQuickAdd}
            onMoveTask={handleStatusChange}
            onDuplicate={duplicateTask}
            onConvertToProject={setShowConvertConfirm}
            onDelete={setShowDeleteConfirm}
            getProjectName={getProjectName}
            getProjectColor={getProjectColor}
          />
        </div>
      )}

      {viewMode === "stats" && (
        <div className="space-y-6">
          <TaskStats
            focusMinutesToday={focusMinutesToday}
            dailyFocusProgress={dailyFocusProgress}
            completedTasksCount={completedTasksCount}
            totalTasksCount={totalTasksCount}
            productivityScore={productivityScore}
            getIndonesianDate={getIndonesianDate}
            setShowShareModal={setShowShareModal}
            timerActive={timerActive}
            timerPaused={timerPaused}
            timerMode={timerMode}
            timerSeconds={timerSeconds}
            focusDuration={focusDuration}
            breakDuration={breakDuration}
            pomodoroCycleMode={pomodoroCycleMode}
            formatTime={formatTime}
            setTimerMode={setTimerMode}
            setTimerActive={setTimerActive}
            setTimerPaused={setTimerPaused}
            setTimerSeconds={setTimerSeconds}
            setFocusDuration={setFocusDuration}
            setBreakDuration={setBreakDuration}
            setPomodoroCycleMode={setPomodoroCycleMode}
            handleQuickLogFocus={handleQuickLogFocus}
            handleStopwatchFinish={handleStopwatchFinish}
            focusTarget={focusTarget}
            onFocusTargetChange={handleFocusTargetChange}
            activities={activities}
            onResetFocusTime={handleResetFocusTime}
          />

          {/* RECENT SHARES */}
          {recentShares.length > 0 && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-3">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-550 uppercase tracking-wider">Bagikan Terakhir</span>
                  <span className="text-[8px] text-zinc-455 dark:text-zinc-500 font-bold mt-0.5">Daftar kartu produktif yang telah Anda bagikan/unduh</span>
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
        </div>
      )}

      {viewMode === "list" && (
        <>
          <TaskFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filterPriority={filterPriority}
            onPriorityChange={setFilterPriority}
            filterProject={filterProject}
            onProjectChange={setFilterProject}
            projects={projects}
          />

          <TaskList
            tasks={filteredTasks}
            statuses={statuses}
            statusColors={statusColors}
            onStatusChange={handleStatusChange}
            onOpenDetail={(task) => setSelectedTaskId(task.id)}
            onOpenEdit={openEditModal}
            onDuplicate={duplicateTask}
            onDelete={setShowDeleteConfirm}
            getProjectName={getProjectName}
            getProjectColor={getProjectColor}
          />
        </>
      )}

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
        statuses={statuses}
        priorities={priorities}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
        onChecklistChange={handleChecklistChange}
        onOpenEdit={openEditModal}
        onDelete={setShowDeleteConfirm}
        getProjectName={getProjectName}
        getProjectColor={getProjectColor}
      />

      <TaskForm
        isOpen={showAddModal}
        mode="add"
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddFormSubmit}
        initialValues={{ status: quickAddStatus }}
        projects={projects}
        priorities={priorities}
        statuses={statuses}
      />

      <TaskForm
        isOpen={!!showEditModal}
        mode="edit"
        onClose={() => setShowEditModal(null)}
        onSubmit={handleEditFormSubmit}
        initialValues={showEditModal ? {
          title: showEditModal.title,
          description: showEditModal.description,
          priority: showEditModal.priority,
          status: showEditModal.status,
          dueDate: showEditModal.dueDate,
          labels: showEditModal.labels.map((l) => l.name).join(", "),
          projectId: showEditModal.projectId || "",
          checklist: showEditModal.checklist || [],
        } : undefined}
        projects={projects}
        priorities={priorities}
        statuses={statuses}
      />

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
                    Bagikan Sesi Produktif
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
                <span className="absolute top-2 left-2 text-[8px] font-bold uppercase tracking-widest text-[var(--text-secondary)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full">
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
    </div>
  )
}
