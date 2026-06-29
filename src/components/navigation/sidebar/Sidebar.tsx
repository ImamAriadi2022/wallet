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
    <aside className={cn("hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r p-6 z-30 transition-colors duration-300", colors.border.light, colors.background.card)}>
      <SidebarHeader isAdmin={isAdmin} />
      <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto pr-1 no-scrollbar">
        <SidebarMenu isAdmin={isAdmin} />
      </nav>
      <SidebarUserSection />
    </aside>
  )
}
