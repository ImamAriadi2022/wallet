"use client"

import React from "react"
import { useCategory } from "@/context/CategoryContext"
import MobileBottomNavigation from "./BottomNavigation"

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const { isInCategoryWorkspace } = useCategory()

  return (
    <div className="block lg:hidden min-h-screen bg-zinc-950">
      {children}
      <MobileBottomNavigation />
    </div>
  )
}
