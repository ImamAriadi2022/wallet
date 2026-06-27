"use client"
import type { ReactNode } from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

interface AdminStatsCardProps {
  icon: ReactNode
  badge: string
  badgeColor: string
  label: string
  value: string | number
  subtext: string
}

export default function AdminStatsCard({ icon, badge, badgeColor, label, value, subtext }: AdminStatsCardProps) {
  return (
    <div className={cn(colors.background.sidebar, "border", colors.border.light, "rounded-3xl p-5", shadows.sm, "space-y-4")}>
      <div className="flex items-center justify-between">
        {icon}
        <span className={cn("text-[8px] font-black uppercase", badgeColor, "px-1.5 py-0.5 rounded")}>{badge}</span>
      </div>
      <div>
        <span className={cn("text-[9px] uppercase font-black", colors.text.secondary, "tracking-wider")}>{label}</span>
        <h3 className={cn("text-xl font-black", colors.text.inverse, "mt-1")}>{value}</h3>
        <p className={cn("text-[9px]", colors.text.secondary, "mt-1")}>{subtext}</p>
      </div>
    </div>
  )
}
