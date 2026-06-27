"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "../theme/colors"

interface AdminLayoutProps {
  sidebar?: React.ReactNode
  navbar?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function AdminLayout({ sidebar, navbar, children, className }: AdminLayoutProps) {
  return (
    <div className={cn("min-h-screen", colors.background.DEFAULT)}>
      {sidebar && (
        <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-zinc-900 shadow-md z-30 hidden lg:block">
          {sidebar}
        </aside>
      )}
      <div className={cn("flex flex-col min-h-screen", sidebar && "lg:ml-64")}>
        {navbar && (
          <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-b border-zinc-200 dark:border-zinc-700">
            {navbar}
          </header>
        )}
        <main className={cn("flex-1 p-4 md:p-6 lg:p-8", className)}>
          {children}
        </main>
      </div>
    </div>
  )
}

export function AdminDesktopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="hidden lg:flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {children}
    </div>
  )
}

export function AdminMobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:hidden min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {children}
    </div>
  )
}
