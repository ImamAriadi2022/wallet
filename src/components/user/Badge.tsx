"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"

type BadgeVariant =
  | "default" | "primary" | "secondary"
  | "success" | "warning" | "danger" | "info"
  | "pink" | "sky" | "purple" | "amber" | "emerald"

interface BadgeProps {
  variant?: BadgeVariant
  size?: "sm" | "md" | "lg"
  children: React.ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: `${colors.text.muted} bg-zinc-100 dark:bg-zinc-800`,
  primary: colors.accent.purple.soft,
  secondary: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400",
  success: colors.accent.emerald.soft,
  warning: colors.accent.amber.soft,
  danger: colors.accent.rose.soft,
  info: colors.accent.sky.soft,
  pink: colors.accent.pink.soft,
  sky: colors.accent.sky.soft,
  purple: colors.accent.purple.soft,
  amber: colors.accent.amber.soft,
  emerald: colors.accent.emerald.soft,
}

const sizeStyles = {
  sm: `${typography.tag} px-1.5 py-0.5`,
  md: `${typography.overline} px-2 py-0.5`,
  lg: "text-xs font-bold px-2.5 py-1",
}

export function Badge({ variant = "default", size = "sm", children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center", radius.badge, variantStyles[variant], sizeStyles[size], className)}>
      {children}
    </span>
  )
}
