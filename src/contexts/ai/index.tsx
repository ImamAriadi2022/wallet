"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"

interface AIContextType {
  quotaUsed: number
  quotaLimit: number
  setQuota: (used: number, limit: number) => void
}

const AIContext = createContext<AIContextType | undefined>(undefined)

export function AIProvider({ children }: { children: ReactNode }) {
  const [quotaUsed, setQuotaUsed] = useState(0)
  const [quotaLimit, setQuotaLimit] = useState(50)
  const setQuota = useCallback((used: number, limit: number) => {
    setQuotaUsed(used)
    setQuotaLimit(limit)
  }, [])
  return (
    <AIContext.Provider value={{ quotaUsed, quotaLimit, setQuota }}>
      {children}
    </AIContext.Provider>
  )
}

export function useAI() {
  const ctx = useContext(AIContext)
  if (!ctx) throw new Error("useAI must be used within AIProvider")
  return ctx
}
