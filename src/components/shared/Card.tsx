"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"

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
  elevated: "shadow-lg",
  outlined: "border border-zinc-200 dark:border-zinc-700",
  flat: "shadow-none",
  interactive: "shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 hover:-translate-y-0.5",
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
        "bg-white dark:bg-zinc-900 rounded-xl overflow-hidden",
        variantStyles[variant],
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {header && (
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-700">{header}</div>
      )}
      {padding === "none" ? children : <div className={paddingStyles[padding]}>{children}</div>}
      {footer && (
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50">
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
        <p className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{value}</p>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      </div>
    </div>
  )
}
