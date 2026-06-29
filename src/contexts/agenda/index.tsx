"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"

interface AgendaContextType {
  events: any[]
  addEvent: (event: any) => void
}

const AgendaContext = createContext<AgendaContextType | undefined>(undefined)

export function AgendaProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<any[]>([])
  const addEvent = useCallback((event: any) => setEvents((prev) => [...prev, event]), [])
  return (
    <AgendaContext.Provider value={{ events, addEvent }}>
      {children}
    </AgendaContext.Provider>
  )
}

export function useAgenda() {
  const ctx = useContext(AgendaContext)
  if (!ctx) throw new Error("useAgenda must be used within AgendaProvider")
  return ctx
}
