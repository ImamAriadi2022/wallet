"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"

interface StatCardProps {
  icon?: React.ReactNode
  label: string
  value: string | number
  variant?: "default" | "primary" | "success" | "warning" | "danger"
  className?: string
  onClick?: () => void
}

const variantIconColors: Record<string, string> = {
  default: colors.primary.text,
  primary: colors.primary.text,
  success: colors.success.text,
  warning: colors.warning.text,
  danger: colors.danger.text,
}

const variantBgColors: Record<string, string> = {
  default: "bg-violet-500/10",
  primary: "bg-violet-500/10",
  success: "bg-green-500/10",
  warning: "bg-amber-500/10",
  danger: "bg-red-500/10",
}

export function StatCard({ icon, label, value, variant = "default", className, onClick }: StatCardProps) {
  return (
    <div
      className={cn(
        colors.background.card, colors.border.DEFAULT, radius.card,
        "p-5 flex items-center gap-3.5", shadows.card,
        onClick && "cursor-pointer hover:border-violet-500/30 transition-all",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {icon && (
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", variantBgColors[variant], variantIconColors[variant])}>
          {icon}
        </div>
      )}
      <div>
        <p className={cn(typography.overline, colors.text.muted)}>{label}</p>
        <h3 className={cn(typography.headline.large, colors.text.primary, "mt-0.5")}>{value}</h3>
      </div>
    </div>
  )
}
