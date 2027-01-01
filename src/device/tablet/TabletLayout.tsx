"use client"

import React from "react"
import TabletBottomNavigation from "./BottomNavigation"

export default function TabletLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="hidden sm:block lg:hidden min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      {children}
      <TabletBottomNavigation />
    </div>
  )
}
