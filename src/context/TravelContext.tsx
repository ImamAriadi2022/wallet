"use client"

import React, { createContext, useContext, useState, ReactNode, useCallback } from "react"
import { apiClient } from "@/lib/api-client"
import type { Trip } from "@/types"

interface TravelContextType {
  trips: Trip[]
  addTrip: (t: Trip) => Promise<void>
  addTripExpense: (tripId: string, amount: number) => Promise<void>
  addTripSaving: (tripId: string, amount: number, sourceAccountId: string) => Promise<void>
  setTripStatus: (tripId: string, status: Trip["status"]) => Promise<void>
  updateTrip: (tripId: string, updatedTrip: Partial<Trip>) => Promise<void>
  deleteTrip: (tripId: string) => Promise<void>
}

const TravelContext = createContext<TravelContextType | undefined>(undefined)

export function TravelProvider({ children }: { children: ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>([])

  const addTrip = useCallback(async (t: Trip) => {
    const res = await apiClient.post<Trip>('/api/trips', t)
    if (res.success && res.data) {
      setTrips((prev) => [...prev, res.data!])
    }
  }, [])

  const deleteTrip = useCallback(async (tripId: string) => {
    const res = await apiClient.delete(`/api/trips/${tripId}`)
    if (res.success) {
      setTrips((prev) => prev.filter((t) => t.id !== tripId))
    }
  }, [])

  const addTripExpense = useCallback(async (tripId: string, amount: number) => {
    const res = await apiClient.post<Trip>(`/api/trips/${tripId}/expenses`, { amount })
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
    }
  }, [])

  const addTripSaving = useCallback(async (tripId: string, amount: number, sourceAccountId: string) => {
    const res = await apiClient.post<Trip>(`/api/trips/${tripId}/savings`, { amount, sourceAccountId })
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
    }
  }, [])

  const setTripStatus = useCallback(async (tripId: string, status: Trip["status"]) => {
    const res = await apiClient.put<Trip>(`/api/trips/${tripId}`, { status })
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
    }
  }, [])

  const updateTrip = useCallback(async (tripId: string, updatedTrip: Partial<Trip>) => {
    const res = await apiClient.put<Trip>(`/api/trips/${tripId}`, updatedTrip)
    if (res.success && res.data) {
      setTrips((prev) => prev.map((t) => (t.id === tripId ? res.data! : t)))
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
