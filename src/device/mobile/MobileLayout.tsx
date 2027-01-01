"use client"

import { useCategory } from "@/context/CategoryContext"
import MobileBottomNavigation from "./BottomNavigation"

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  useCategory()

  return (
    <div className="block lg:hidden min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      {children}
      <MobileBottomNavigation />
    </div>
  )
}
