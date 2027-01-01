"use client"

import React, { ReactNode } from "react"

interface Props {
  ready: boolean
  children: ReactNode
}

export default function AppInitializer({ ready, children }: Props) {
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-[var(--text-primary)] p-4 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent animate-spin rounded-full" />
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">Menyiapkan NexAI...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
