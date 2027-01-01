"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "./AuthContext"
import type { Trip } from "@/types"

const EXTRA_FIELDS = ['budgetBreakdown', 'checklist', 'research', 'agenda', 'review', 'knowledgeBase', 'goalId', 'savingAccountId'] as const

function serializeExtra(t: Partial<Trip>): string {
  const extra: Record<string, any> = {}
  for (const field of EXTRA_FIELDS) {
    if ((t as any)[field] !== undefined) {
      extra[field] = (t as any)[field]
    }
  }
  return JSON.stringify(extra)
}

function deserialize(t: any): Trip {
  if (t.notes) {
    try {
      const extra = JSON.parse(t.notes)
      return { ...t, ...extra }
    } catch { /* ignore */ }
  }
  return t
}

function stripExtra(t: Partial<Trip>): any {
  const base = { ...t }
  for (const field of EXTRA_FIELDS) {
    delete (base as any)[field]
  }
  base.notes = serializeExtra(t)
  return base
}

interface TravelContextType {
  trips: Trip[]
  addTrip: (t: Trip) => Promise<Trip>
  addTripExpense: (tripId: string, amount: number) => Promise<void>
  addTripSaving: (tripId: string, amount: number, sourceAccountId: string) => Promise<boolean>
  setTripStatus: (tripId: string, status: Trip["status"]) => Promise<void>
  updateTrip: (tripId: string, updatedTrip: Partial<Trip>) => Promise<void>
  deleteTrip: (tripId: string) => Promise<void>
}

const TravelContext = createContext<TravelContextType | undefined>(undefined)

export function TravelProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [trips, setTrips] = useState<Trip[]>([])

  useEffect(() => {
    if (!isLoggedIn) {
      setTrips([])
      return
    }

    const loadTrips = async () => {
      try {
        const res = await apiClient.get<Trip[]>('/api/trips')
        if (res.success && res.data) {
          setTrips(res.data.map(deserialize))
        }
      } catch (err) {
        console.error("Failed to load trips:", err)
      }
    }

    loadTrips()
  }, [isLoggedIn])

  const applyServerTrip = useCallback((localTrip: any, serverRaw: any) => {
    const server = deserialize(serverRaw)
    // server base fields + local extra fields (in case server deserialize didn't have them)
    return { ...server, ...localTrip }
  }, [])

  const addTrip = useCallback(async (t: Trip): Promise<Trip> => {
    const optimisticId = t.id || 'trip-' + Date.now().toString(36)
    const optimistic: Trip = { ...t, id: optimisticId }

    setTrips((prev) => [...prev, optimistic])

    try {
      const body = stripExtra(t)
      const res = await apiClient.post<Trip>('/api/trips', body)
      if (res.success && res.data) {
        const merged = applyServerTrip(optimistic, res.data)
        setTrips((prev) => prev.map((x) => x.id === optimisticId ? merged : x))
        return merged
      } else {
        console.error('addTrip API error:', res.error)
      }
    } catch (err) {
      console.error('addTrip network error:', err)
    }

    return optimistic
  }, [applyServerTrip])

  const deleteTrip = useCallback(async (tripId: string) => {
    const res = await apiClient.delete(`/api/trips/${tripId}`)
    if (res.success) {
      setTrips((prev) => prev.filter((t) => t.id !== tripId))
    }
  }, [])

  const addTripExpense = useCallback(async (tripId: string, amount: number) => {
    const res = await apiClient.post<Trip>(`/api/trips/${tripId}/expenses`, { amount })
    if (res.success && res.data) {
      const deserialized = deserialize(res.data)
      setTrips((prev) => prev.map((t) => (t.id === tripId ? deserialized : t)))
    }
  }, [])

  const addTripSaving = useCallback(async (tripId: string, amount: number, sourceAccountId: string): Promise<boolean> => {
    const res = await apiClient.post<Trip>(`/api/trips/${tripId}/savings`, { amount, accountId: sourceAccountId })
    if (res.success && res.data) {
      const deserialized = deserialize(res.data)
      setTrips((prev) => prev.map((t) => (t.id === tripId ? deserialized : t)))
      return true
    }
    return false
  }, [])

  const setTripStatus = useCallback(async (tripId: string, status: Trip["status"]) => {
    const res = await apiClient.put<Trip>(`/api/trips/${tripId}`, { status })
    if (res.success && res.data) {
      const deserialized = deserialize(res.data)
      setTrips((prev) => prev.map((t) => (t.id === tripId ? deserialized : t)))
    }
  }, [])

  const updateTrip = useCallback(async (tripId: string, updatedTrip: Partial<Trip>) => {
    try {
      const body = stripExtra(updatedTrip)
      console.log('[TravelContext] updateTrip body:', JSON.stringify(body))
      const res = await apiClient.put<Trip>(`/api/trips/${tripId}`, body)
      if (res.success && res.data) {
        const deserialized = deserialize(res.data)
        setTrips((prev) => prev.map((t) => (t.id === tripId ? deserialized : t)))
      } else {
        console.error('[TravelContext] updateTrip failed:', res.error, res.details)
      }
    } catch (err) {
      console.error('[TravelContext] updateTrip exception:', err)
    }
  }, [])

  return (
    <TravelContext.Provider value={{ trips, addTrip, deleteTrip, addTripExpense, addTripSaving, setTripStatus, updateTrip }}>
      {children}
    </TravelContext.Provider>
  )
}

export function useTravel() {
  const ctx = useContext(TravelContext)
  if (!ctx) throw new Error("useTravel must be used within TravelProvider")
  return ctx
}