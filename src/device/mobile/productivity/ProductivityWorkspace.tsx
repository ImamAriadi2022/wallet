"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useApp } from "@/context/AppContext"
import { useCategory } from "@/context/CategoryContext"
import { ArrowLeft, BarChart3, ListTodo, FolderKanban, Clock } from "lucide-react"

import DashboardTab from "./components/DashboardTab"
import TasksTab from "./components/TasksTab"
import ProjectsTab from "./components/ProjectsTab"
import StatsTab from "./components/StatsTab"
import TimerTab from "./components/TimerTab"

type TabId = "dashboard" | "tasks" | "projects" | "stats" | "timer"

export default function MobileProductivityWorkspace() {
  const {
    tasks,
    projects,
    addTask,
    updateTaskStatus,
    deleteTask,
    addProject,
    updateProjectProgress,
    deleteProject,
    addActivityLog
  } = useApp()

  const { setActiveCategory } = useCategory()
  const [activeTab, setActiveTab] = useState<TabId>("dashboard")
  const [focusMinutesToday, setFocusMinutesToday] = useState(0)

  // Load focus minutes from localStorage on client-side mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("productivity_focus_minutes_today")
      if (saved) {
        setFocusMinutesToday(parseInt(saved, 10))
      }
    }
  }, [])

  const handleAddFocusMinutes = (minutes: number) => {
    const nextVal = focusMinutesToday + minutes
    setFocusMinutesToday(nextVal)
    if (typeof window !== "undefined") {
      localStorage.setItem("productivity_focus_minutes_today", String(nextVal))
    }
    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: "Sesi Fokus Selesai",
      description: `Menyelesaikan sesi fokus selama ${minutes} menit.`,
      timestamp: new Date().toISOString()
    })
  }

  const handleTaskToggle = async (taskId: string, currentStatus: string, title: string) => {
    const nextStatus = currentStatus === "DONE" ? "TODO" : "DONE"
    await updateTaskStatus(taskId, nextStatus)
    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: nextStatus === "DONE" ? "Tugas Selesai" : "Tugas Diaktifkan",
      description: `${nextStatus === "DONE" ? "Menyelesaikan" : "Membuka kembali"} tugas '${title}'.`,
      timestamp: new Date().toISOString()
    })
  }

  const handleAddTask = async (title: string, priority: "HIGH" | "MEDIUM" | "LOW", dueDate: string) => {
    const taskData = {
      id: `tsk-${Date.now()}`,
      userId: "",
      title,
      description: "",
      status: "TODO" as const,
      priority,
      dueDate: dueDate || "",
      projectId: undefined,
      labels: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    await addTask(taskData)
    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: "Tugas Ditambahkan",
      description: `Membuat tugas baru '${title}'.`,
      timestamp: new Date().toISOString()
    })
  }

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id)
  }

  const handleAddProject = async (
    name: string,
    description: string,
    status: "PLANNING" | "ACTIVE" | "COMPLETED" | "ON_HOLD",
    progress: number
  ) => {
    const projectData = {
      id: `prj-${Date.now()}`,
      userId: "",
      name,
      description: description || "",
      status,
      progress,
      color: "#7c3aed",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    await addProject(projectData)
    addActivityLog({
      id: `act-${Date.now()}`,
      type: "TASK",
      title: "Proyek Ditambahkan",
      description: `Membuat proyek baru '${name}'.`,
      timestamp: new Date().toISOString()
    })
  }

  const handleUpdateProjectProgress = async (projectId: string, progress: number) => {
    await updateProjectProgress(projectId, progress)
  }

  const handleDeleteProject = async (projectId: string) => {
    await deleteProject(projectId)
  }

  const tabsConfig = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "tasks", label: "Tugas", icon: ListTodo },
    { id: "projects", label: "Proyek", icon: FolderKanban },
    { id: "stats", label: "Statistik", icon: Clock },
    { id: "timer", label: "Fokus", icon: Clock }
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col min-h-screen bg-[var(--background)] pb-28 text-[var(--text-primary)] relative"
    >
      {/* Top Header */}
      <div className="px-4 pt-6 pb-4 flex items-center gap-3 border-b border-[var(--border)] bg-[var(--background)] backdrop-blur sticky top-0 z-40">
        <button
          onClick={() => setActiveCategory("home")}
          className="w-8 h-8 rounded-xl bg-[var(--surface)] hover:bg-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </button>
        <div>
          <h1 className="text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">Productivity Center</h1>
          <p className="text-[10px] text-[var(--text-tertiary)] font-semibold mt-0.5">Mencatat tugas & durasi fokus pomodoro</p>
        </div>
      </div>

      {/* Render Active Tab Component */}
      <div className="flex-1 p-4 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <DashboardTab
              key="dashboard"
              tasks={tasks}
              projects={projects}
              onToggleTask={handleTaskToggle}
              onSwitchTab={setActiveTab}
              focusMinutesToday={focusMinutesToday}
            />
          )}

          {activeTab === "tasks" && (
            <TasksTab
              key="tasks"
              tasks={tasks}
              onToggleTask={handleTaskToggle}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === "projects" && (
            <ProjectsTab
              key="projects"
              projects={projects}
              onAddProject={handleAddProject}
              onUpdateProjectProgress={handleUpdateProjectProgress}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === "stats" && (
            <StatsTab
              key="stats"
              tasks={tasks}
              projects={projects}
              focusMinutesToday={focusMinutesToday}
            />
          )}

          {activeTab === "timer" && (
            <TimerTab
              key="timer"
              onAddFocusMinutes={handleAddFocusMinutes}
              focusMinutesToday={focusMinutesToday}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Tab Navigation Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-[var(--background)] backdrop-blur-lg border-t border-[var(--border)] px-4 py-2 flex justify-around items-center z-40 max-w-md mx-auto">
        {tabsConfig.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabId)}
              className="flex flex-col items-center gap-1 py-1 px-3 relative"
            >
              <Icon
                className={`w-5 h-5 transition-transform duration-200 ${
                  isActive ? "text-violet-400 scale-110" : "text-[var(--text-tertiary)] hover:text-zinc-400"
                }`}
              />
              <span
                className={`text-[8px] font-black uppercase tracking-wider transition-colors duration-200 ${
                  isActive ? "text-violet-400" : "text-[var(--text-tertiary)]"
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="activeBubbleProductivity"
                  className="absolute -bottom-1 w-5 h-1 bg-violet-500 rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
