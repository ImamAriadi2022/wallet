"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"

interface SettingsContextType {
  locale: string
  setLocale: (locale: string) => void
  theme: "DARK"
  setTheme: (theme: "DARK") => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState("id")
  const setLocale = useCallback((l: string) => setLocaleState(l), [])

  const setTheme = useCallback((t: "DARK") => {}, [])

  return (
    <SettingsContext.Provider value={{ locale, setLocale, theme: "DARK", setTheme }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider")
  return ctx
}
