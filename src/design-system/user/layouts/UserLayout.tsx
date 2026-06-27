"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

interface UserLayoutProps {
  sidebar?: React.ReactNode
  navbar?: React.ReactNode
  bottomNav?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function UserLayout({ sidebar, navbar, bottomNav, children, className }: UserLayoutProps) {
  return (
    <div className={cn("min-h-screen", colors.background.DEFAULT)}>
      {navbar && (
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg border-b border-zinc-200 dark:border-zinc-700">
          {navbar}
        </header>
      )}
      <div className="flex">
        {sidebar && (
          <aside className="hidden lg:block w-64 flex-shrink-0 border-r border-zinc-200 dark:border-zinc-700 min-h-[calc(100vh-4rem)] bg-white dark:bg-zinc-900">
            {sidebar}
          </aside>
        )}
        <main className={cn("flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full", className)}>
          {children}
        </main>
      </div>
      {bottomNav && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-700">
          {bottomNav}
        </nav>
      )}
    </div>
  )
}

export function UserDesktopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="hidden lg:block">
      {children}
    </div>
  )
}

export function UserMobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="block lg:hidden pb-16">
      {children}
    </div>
  )
}

export function UserContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  )
}

export function UserCard({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-zinc-900 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden",
        onClick && "cursor-pointer hover:-translate-y-0.5",
        className,
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
