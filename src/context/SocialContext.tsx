"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type { Team, TeamMember, WeddingEvent } from "@/types"

interface SocialContextType {
  teams: Team[]
  weddingEvents: WeddingEvent[]

  refreshTeams: () => Promise<void>

  addTeam: (team: Team) => Promise<void>
  updateTeam: (teamId: string, updates: Partial<Team>) => Promise<void>
  deleteTeam: (teamId: string) => Promise<void>
  addTeamMember: (teamId: string, memberName: string, role: string) => Promise<void>
  removeTeamMember: (teamId: string, memberId: string) => Promise<void>
  addTeamFile: (teamId: string, name: string, size: string, sizeInBytes: number) => Promise<void>
  deleteTeamFile: (teamId: string, fileId: string) => Promise<void>

  addWeddingEvent: (w: WeddingEvent) => void
}

const SocialContext = createContext<SocialContextType | undefined>(undefined)

export function SocialProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [teams, setTeams] = useState<Team[]>([])
  const [weddingEvents, setWeddingEvents] = useState<WeddingEvent[]>([])

  // Load weddingEvents from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexai_wedding_events")
      if (saved) {
        setWeddingEvents(JSON.parse(saved))
      }
    } catch (e) {
      console.error("[JSON_PARSE] Failed to parse wedding events from localStorage", { error: e })
    }
  }, [])

  // Save weddingEvents to localStorage when it changes
  useEffect(() => {
    if (weddingEvents.length > 0) {
      localStorage.setItem("nexai_wedding_events", JSON.stringify(weddingEvents))
    }
  }, [weddingEvents])

  const refreshTeams = useCallback(async () => {
    try {
      const res = await apiClient.get<Team[]>('/api/teams')
      if (res.success && res.data) {
        setTeams(res.data)
      }
    } catch (err) {
      console.error("Failed to load teams:", err)
    }
  }, [])

  useEffect(() => {
    if (!isLoggedIn) {
      setTeams([])
      return
    }

    refreshTeams()
  }, [isLoggedIn, refreshTeams])

  const addTeam = useCallback(async (team: Team) => {
    const res = await apiClient.post<Team>('/api/teams', team)
    if (res.success && res.data) {
      setTeams((prev) => [...prev, res.data!])
    }
  }, [])

  const updateTeam = useCallback(async (teamId: string, updates: Partial<Team>) => {
    const res = await apiClient.put<Team>(`/api/teams/${teamId}`, updates)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    }
  }, [])

  const deleteTeam = useCallback(async (teamId: string) => {
    const res = await apiClient.delete(`/api/teams/${teamId}`)
    if (res.success) {
      setTeams((prev) => prev.filter((t) => t.id !== teamId))
    }
  }, [])

  const addTeamMember = useCallback(async (teamId: string, memberName: string, role: string) => {
    const res = await apiClient.post<any>(`/api/teams/${teamId}/members`, { name: memberName, role })
    if (res.success) {
      if (res.data) {
        setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
      }
      alert(res.message || "Undangan tim berhasil dikirim!")
    } else {
      alert(res.message || "Gagal mengirim undangan.")
    }
  }, [])

  const removeTeamMember = useCallback(async (teamId: string, memberId: string) => {
    const res = await apiClient.delete<Team>(`/api/teams/${teamId}/members/${memberId}`)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    }
  }, [])

  const addTeamFile = useCallback(async (teamId: string, name: string, size: string, sizeInBytes: number) => {
    const res = await apiClient.post<Team>(`/api/teams/${teamId}/files`, { name, size, sizeInBytes })
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    }
  }, [])

  const deleteTeamFile = useCallback(async (teamId: string, fileId: string) => {
    const res = await apiClient.delete<Team>(`/api/teams/${teamId}/files/${fileId}`)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    }
  }, [])

  const addWeddingEvent = useCallback((w: WeddingEvent) => {
    setWeddingEvents((prev) => [w, ...prev])
  }, [])

  return (
    <SocialContext.Provider
      value={{
        teams, weddingEvents, refreshTeams,
        addTeam, updateTeam, deleteTeam, addTeamMember, removeTeamMember,
        addTeamFile, deleteTeamFile,
        addWeddingEvent,
      }}
    >
      {children}
    </SocialContext.Provider>
  )
}

export function useSocial() {
  const ctx = useContext(SocialContext)
  if (!ctx) throw new Error("useSocial must be used within SocialProvider")
  return ctx
}
