"use client"
import type { ReactNode } from "react"
import { cn } from "@/design-system/shared/utilities/cn"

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
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-5 shadow-[var(--shadow-card)] space-y-3">
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-[10px] bg-[var(--surface-secondary)] flex items-center justify-center">
          {icon}
        </div>
        <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", badgeColor)}>{badge}</span>
      </div>
      <div>
        <span className="text-[12px] font-medium text-[var(--text-secondary)]">{label}</span>
        <h3 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)] mt-1 tabular-nums leading-tight">
          {value}
        </h3>
        <p className="text-[12px] text-[var(--text-tertiary)] mt-1">{subtext}</p>
      </div>
    </div>
  )
}
