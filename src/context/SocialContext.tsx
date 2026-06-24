"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import type { Team, TeamMember, WeddingEvent } from "@/types"

interface SocialContextType {
  teams: Team[]
  weddingEvents: WeddingEvent[]

  addTeam: (team: Team) => Promise<void>
  updateTeam: (teamId: string, updates: Partial<Team>) => Promise<void>
  deleteTeam: (teamId: string) => Promise<void>
  addTeamMember: (teamId: string, member: TeamMember) => Promise<void>
  removeTeamMember: (teamId: string, memberId: string) => Promise<void>

  addWeddingEvent: (w: WeddingEvent) => void
}

const SocialContext = createContext<SocialContextType | undefined>(undefined)

export function SocialProvider({ children }: { children: ReactNode }) {
  const [teams, setTeams] = useState<Team[]>([])
  const [weddingEvents, setWeddingEvents] = useState<WeddingEvent[]>([])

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

  const addTeamMember = useCallback(async (teamId: string, member: TeamMember) => {
    const res = await apiClient.post<Team>(`/api/teams/${teamId}/members`, member)
    if (res.success && res.data) {
      setTeams((prev) => prev.map((t) => (t.id === teamId ? res.data! : t)))
    }
  }, [])

  const removeTeamMember = useCallback(async (teamId: string, memberId: string) => {
    const res = await apiClient.delete<Team>(`/api/teams/${teamId}/members/${memberId}`)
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
        teams, weddingEvents,
        addTeam, updateTeam, deleteTeam, addTeamMember, removeTeamMember,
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
