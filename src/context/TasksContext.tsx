"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type { Task, Project } from "@/types"

interface TasksContextType {
  tasks: Task[]
  projects: Project[]

  refreshTasksAndProjects: () => Promise<void>

  addTask: (task: Task) => Promise<void>
  updateTaskStatus: (taskId: string, newStatus: Task["status"]) => Promise<void>
  deleteTask: (taskId: string) => Promise<void>
  updateTask: (taskId: string, updatedTask: Partial<Task>) => Promise<void>
  duplicateTask: (taskId: string) => void
  convertTaskToProject: (taskId: string) => void

  addProject: (project: Project) => Promise<void>
  updateProject: (projectId: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (projectId: string) => Promise<void>
  updateProjectProgress: (projectId: string, progress: number) => Promise<void>
}

const TasksContext = createContext<TasksContextType | undefined>(undefined)

export function TasksProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [projects, setProjects] = useState<Project[]>([])

  const refreshTasksAndProjects = useCallback(async () => {
    try {
      const [taskRes, projRes] = await Promise.all([
        apiClient.get<Task[]>('/api/tasks?limit=200'),
        apiClient.get<Project[]>('/api/projects')
      ])

      if (taskRes.success && taskRes.data) {
        setTasks(taskRes.data)
      }
      if (projRes.success && projRes.data) {
        setProjects(projRes.data)
      }
    } catch (err) {
      console.error("Failed to load tasks and projects:", err)
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn) {
      setTasks([])
      setProjects([])
      return
    }

    refreshTasksAndProjects()
  }, [isLoggedIn, refreshTasksAndProjects])

  const addTask = useCallback(async (task: Task) => {
    const res = await apiClient.post<Task>('/api/tasks', task)
    if (res.success && res.data != null) {
      setTasks((prev) => [res.data as Task, ...prev])
    }
  }, [])

  const updateTaskStatus = useCallback(async (taskId: string, newStatus: Task["status"]) => {
    let previousStatus: Task["status"] | undefined
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          previousStatus = t.status
          return { ...t, status: newStatus }
        }
        return t
      })
    )
    const res = await apiClient.put<Task>(`/api/tasks/${taskId}/status`, { status: newStatus })
    if (res.success && res.data != null) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? (res.data as Task) : t)))
    } else if (previousStatus !== undefined) {
      const rollback = previousStatus
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: rollback } : t)))
    }
  }, [])

  const deleteTask = useCallback(async (taskId: string) => {
    const res = await apiClient.delete(`/api/tasks/${taskId}`)
    if (res.success) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
    }
  }, [])

  const updateTask = useCallback(async (taskId: string, updatedTask: Partial<Task>) => {
    // Optimistically reflect checklist changes immediately
    if (updatedTask.checklist !== undefined) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...updatedTask } : t)))
    }
    const res = await apiClient.put<Task>(`/api/tasks/${taskId}`, updatedTask)
    if (res.success && res.data != null) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? (res.data as Task) : t)))
    }
  }, [])

  const duplicateTask = useCallback((taskId: string) => {
    const taskToDup = tasks.find((t) => t.id === taskId)
    if (taskToDup) {
      const cloned: Task = { ...taskToDup, id: `tsk-${Date.now()}`, title: `${taskToDup.title} (Salinan)` }
      setTasks((prev) => [cloned, ...prev])
    }
  }, [tasks])

  const convertTaskToProject = useCallback((taskId: string) => {
    const taskToConvert = tasks.find((t) => t.id === taskId)
    if (taskToConvert) {
      const newProjId = `proj-${Date.now()}`
      setProjects((prev) => [...prev, { id: newProjId, name: taskToConvert.title, description: taskToConvert.description || `Project dari: ${taskToConvert.title}`, progress: 0, status: "PLANNING", color: "#8b5cf6" }])
      updateTask(taskId, { projectId: newProjId })
    }
  }, [tasks, updateTask])

  const addProject = useCallback(async (project: Project) => {
    const res = await apiClient.post<Project>('/api/projects', project)
    if (res.success && res.data != null) {
      setProjects((prev) => [...prev, res.data as Project])
    }
  }, [])

  const updateProject = useCallback(async (projectId: string, updates: Partial<Project>) => {
    const res = await apiClient.put<Project>(`/api/projects/${projectId}`, updates)
    if (res.success && res.data != null) {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.data as Project : p)))
    }
  }, [])

  const deleteProject = useCallback(async (projectId: string) => {
    const res = await apiClient.delete(`/api/projects/${projectId}`)
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId))
    }
  }, [])

  const updateProjectProgress = useCallback(async (projectId: string, progress: number) => {
    const res = await apiClient.put<Project>(`/api/projects/${projectId}`, { progress })
    if (res.success && res.data != null) {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? res.data as Project : p)))
    }
  }, [])

  return (
    <TasksContext.Provider
      value={{
        tasks, projects, refreshTasksAndProjects,
        addTask, updateTaskStatus, deleteTask, updateTask, duplicateTask, convertTaskToProject,
        addProject, updateProject, deleteProject, updateProjectProgress,
      }}
    >
      {children}
    </TasksContext.Provider>
  )
}

export function useTasks() {
  const ctx = useContext(TasksContext)
  if (!ctx) throw new Error("useTasks must be used within TasksProvider")
  return ctx
}
