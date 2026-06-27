"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

interface StatCardProps {
  icon?: React.ReactNode
  label: string
  value: string | number
  trend?: "up" | "down" | "neutral"
  trendValue?: string
  variant?: "default" | "primary" | "success" | "warning" | "danger"
  className?: string
  onClick?: () => void
}

const variantIcons = {
  default: colors.primary.text,
  primary: colors.primary.text,
  success: colors.success.text,
  warning: colors.warning.text,
  danger: colors.danger.text,
}

const variantBg = {
  default: "bg-violet-50 dark:bg-violet-950/40",
  primary: "bg-violet-50 dark:bg-violet-950/40",
  success: "bg-green-50 dark:bg-green-950/40",
  warning: "bg-amber-50 dark:bg-amber-950/40",
  danger: "bg-red-50 dark:bg-red-950/40",
}

export function StatCard({ icon, label, value, trend, trendValue, variant = "default", className, onClick }: StatCardProps) {
  return (
    <div
      className={cn(
        colors.background.card, colors.border.DEFAULT, radius.card,
        "p-5 flex items-center gap-3.5", shadows.card,
        onClick && "cursor-pointer hover:-translate-y-0.5 transition-all duration-200",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {icon && (
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", variantBg[variant], variantIcons[variant])}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className={cn(typography.overline, colors.text.muted)}>{label}</p>
        <h3 className={cn(typography.headline.large, colors.text.primary, "mt-0.5 truncate")}>{value}</h3>
        {trend && trendValue && (
          <p className={cn("text-[10px] font-bold mt-0.5", {
            [colors.success.text]: trend === "up",
            [colors.danger.text]: trend === "down",
            [colors.text.secondary]: trend === "neutral",
          })}>
            {trendValue}
          </p>
        )}
      </div>
    </div>
  )
}
