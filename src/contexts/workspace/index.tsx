"use client"

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react"

interface WorkspaceContextType {
  workspace: string | null
  setWorkspace: (ws: string | null) => void
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspaceState] = useState<string | null>(null)
  const setWorkspace = useCallback((ws: string | null) => setWorkspaceState(ws), [])
  return (
    <WorkspaceContext.Provider value={{ workspace, setWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider")
  return ctx
}
