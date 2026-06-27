"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"

type BadgeVariant = "default" | "primary" | "success" | "warning" | "danger" | "info" | "purple" | "pink" | "sky"

interface BadgeProps {
  variant?: BadgeVariant
  size?: "sm" | "md"
  children: React.ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: `${colors.text.muted} bg-zinc-800/50`,
  primary: colors.accent.purple.soft,
  success: colors.accent.emerald.soft,
  warning: colors.accent.amber.soft,
  danger: colors.accent.rose.soft,
  info: colors.accent.sky.soft,
  purple: colors.accent.purple.soft,
  pink: colors.accent.pink.soft,
  sky: colors.accent.sky.soft,
}

const sizeStyles = {
  sm: `${typography.tag} px-1.5 py-0.5`,
  md: `${typography.overline} px-2 py-0.5`,
}

export function Badge({ variant = "default", size = "sm", children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center", radius.badge, variantStyles[variant], sizeStyles[size], className)}>
      {children}
    </span>
  )
}
