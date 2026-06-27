"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

type CardVariant = "elevated" | "outlined" | "flat" | "interactive"

interface CardProps {
  variant?: CardVariant
  padding?: "none" | "sm" | "md" | "lg" | "xl"
  header?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

const variantStyles: Record<CardVariant, string> = {
  elevated: `${shadows.lg}`,
  outlined: `border ${colors.border.DEFAULT}`,
  flat: `${shadows.none}`,
  interactive: `${shadows.sm} hover:${shadows.md} cursor-pointer transition-all duration-200 hover:-translate-y-0.5`,
}

const paddingStyles = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
  xl: "p-8",
}

export function Card({
  variant = "elevated",
  padding = "md",
  header,
  footer,
  children,
  className,
  onClick,
}: CardProps) {
  return (
    <div
      className={cn(
        colors.background.card,
        radius.card,
        variantStyles[variant],
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {header && (
        <div className={`px-6 py-4 border-b ${colors.border.DEFAULT}`}>
          {header}
        </div>
      )}
      {padding === "none" ? children : <div className={paddingStyles[padding]}>{children}</div>}
      {footer && (
        <div className={`px-6 py-4 border-t ${colors.border.DEFAULT} ${colors.surface.secondary}`}>
          {footer}
        </div>
      )}
    </div>
  )
}

export function CardStat({ value, label, className }: { value: string; label: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-4 p-4", className)}>
      <div>
        <p className={`text-2xl font-bold tracking-tight ${colors.text.primary}`}>{value}</p>
        <p className={`text-sm ${colors.text.secondary}`}>{label}</p>
      </div>
    </div>
  )
}
