"use client"

import { usePathname } from "next/navigation"
import { useApp } from "@/context/AppContext"
import {
  LayoutDashboard, ListTodo, FolderKanban, Plane, Users,
  Sparkles, MessageSquareQuote, ShieldCheck, Settings,
  Gift, Server, Cpu, Activity
} from "lucide-react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import NavigationItem from "./NavigationItem"

export default function BottomNavigation() {
  const pathname = usePathname()
  const { currentUser } = useApp()
  const isAdmin = currentUser.username === "admin"

  const adminItems = [
    { id: "dashboard", href: "/admin?tab=dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "campaigns", href: "/admin?tab=campaigns", label: "Campaigns", icon: Sparkles },
    { id: "users", href: "/admin?tab=users", label: "Users", icon: Users },
    { id: "subscriptions", href: "/admin?tab=subscriptions", label: "Subs", icon: Gift },
    { id: "feature-flags", href: "/admin?tab=feature-flags", label: "Flags", icon: Settings },
    { id: "system-health", href: "/admin?tab=system-health", label: "Health", icon: Server },
  ]

  const userItems = [
    { href: "/workspace", label: "Workspace", icon: LayoutDashboard },
    { href: "/tasks", label: "Tasks", icon: ListTodo },
    { href: "/projects", label: "Projects", icon: FolderKanban },
    { href: "/travel", label: "Travel", icon: Plane },
    { href: "/teams", label: "Teams", icon: Users },
    { href: "/campaigns", label: "Campaigns", icon: Sparkles },
    { href: "/testimoni", label: "Testimoni", icon: MessageSquareQuote },
    { href: "/trust", label: "Trust", icon: ShieldCheck },
    { href: "/pengaturan", label: "Setting", icon: Settings },
  ]

  const items = isAdmin ? adminItems : userItems

  return (
    <div className="md:hidden fixed bottom-4 left-4 right-4 z-40">
      <div className={cn("backdrop-blur-xl p-2 flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth",
        colors.background.header, "border border-zinc-200/50 dark:border-zinc-800/80", shadows.modal, radius["2xl"])}>
        {items.map((item) => (
          <NavigationItem key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            active={pathname === item.href || (item.href === "/workspace" && pathname === "/")}
            activeColor={isAdmin ? "emerald" : "violet"}
          />
        ))}
      </div>
    </div>
  )
}
