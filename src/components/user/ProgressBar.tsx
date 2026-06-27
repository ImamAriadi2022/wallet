"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"

interface ProgressBarProps {
  value: number
  max?: number
  size?: "sm" | "md" | "lg"
  variant?: "primary" | "success" | "warning" | "danger"
  showLabel?: boolean
  label?: string
  className?: string
}

const sizeStyles = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
}

const variantStyles = {
  primary: colors.primary.bg,
  success: colors.success.bg,
  warning: colors.warning.bg,
  danger: colors.danger.bg,
}

export function ProgressBar({ value, max = 100, size = "sm", variant = "primary", showLabel, label, className }: ProgressBarProps) {
  const pct = Math.min(Math.round((value / max) * 100), 100)

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className={cn("flex items-center justify-between mb-1", typography.timestamp)}>
          {label && <span>{label}</span>}
          <span>{pct}%</span>
        </div>
      )}
      <div className={cn("w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900", radius.full, sizeStyles[size])}>
        <div
          className={cn("h-full transition-all duration-500 ease-out", radius.full, variantStyles[variant])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
