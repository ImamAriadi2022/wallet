import React from "react"

export function AdminMobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:hidden min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {children}
    </div>
  )
}
