"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"

interface SettingsContextType {
  locale: string
  setLocale: (locale: string) => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState("id")
  const setLocale = useCallback((l: string) => setLocaleState(l), [])
  return (
    <SettingsContext.Provider value={{ locale, setLocale }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider")
  return ctx
}
