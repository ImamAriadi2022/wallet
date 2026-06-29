"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"

interface PermissionContextType {
  role: "user" | "admin" | null
  setRole: (role: "user" | "admin" | null) => void
}

const PermissionContext = createContext<PermissionContextType | undefined>(undefined)

export function PermissionProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<"user" | "admin" | null>(null)
  const setRole = useCallback((r: "user" | "admin" | null) => setRoleState(r), [])
  return (
    <PermissionContext.Provider value={{ role, setRole }}>
      {children}
    </PermissionContext.Provider>
  )
}

export function usePermission() {
  const ctx = useContext(PermissionContext)
  if (!ctx) throw new Error("usePermission must be used within PermissionProvider")
  return ctx
}
