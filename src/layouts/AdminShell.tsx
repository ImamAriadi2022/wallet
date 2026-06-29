"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import ErrorBoundary from "@/components/ErrorBoundary"

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn("min-h-screen flex flex-col transition-colors duration-300", colors.background.DEFAULT)}>
      <main className="flex-1 w-full">
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </main>
    </div>
  )
}
