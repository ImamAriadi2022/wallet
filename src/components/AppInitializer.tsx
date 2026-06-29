"use client"

import React, { ReactNode } from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { radius } from "@/design-system/desktop/user/theme/radius"

interface Props {
  ready: boolean
  children: ReactNode
}

export default function AppInitializer({ ready, children }: Props) {
  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className={cn("w-10 h-10 border-2 border-violet-500 border-t-transparent animate-spin", radius.full)} />
          <p className="text-xs font-bold text-zinc-400">Menyiapkan sesi NEXAI...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
