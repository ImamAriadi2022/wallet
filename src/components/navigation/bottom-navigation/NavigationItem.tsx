"use client"

import Link from "next/link"
import { cn } from "@/design-system/shared/utilities/cn"
import { radius } from "@/design-system/desktop/user/theme/radius"
import type { ElementType } from "react"

interface Props {
  href: string
  label: string
  icon: ElementType
  active: boolean
  activeColor?: string
}

export default function NavigationItem({ href, label, icon: Icon, active, activeColor = "violet" }: Props) {
  const activeClasses: Record<string, string> = {
    violet: "text-violet-600 dark:text-violet-400 bg-violet-50/50 dark:bg-violet-955/30",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-955/30",
  }

  return (
    <Link href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-1 min-w-[56px] flex-1 py-1.5 transition-all", radius.xl,
        active ? activeClasses[activeColor] || activeClasses.violet
          : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-850 dark:hover:text-zinc-200"
      )}
    >
      <Icon className={cn("w-3.5 h-3.5", active ? "text-current" : "text-zinc-450 dark:text-zinc-500")} />
      <span className="text-[8px] font-bold tracking-tight whitespace-nowrap">{label}</span>
    </Link>
  )
}
