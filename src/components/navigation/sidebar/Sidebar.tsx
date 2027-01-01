"use client"

import { useApp } from "@/context/AppContext"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import SidebarHeader from "./SidebarHeader"
import SidebarMenu from "./SidebarMenu"
import SidebarUserSection from "./SidebarUserSection"

export default function Sidebar() {
  const { currentUser } = useApp()
  const isAdmin = currentUser.username === "admin"

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-[var(--border)] bg-[var(--surface)] px-3.5 py-5 z-30 transition-colors duration-150">
      <SidebarHeader isAdmin={isAdmin} />
      <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto px-0.5">
        <SidebarMenu isAdmin={isAdmin} />
      </nav>
      <SidebarUserSection />
    </aside>
  )
}
