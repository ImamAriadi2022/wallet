"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { typography } from "@/design-system/desktop/admin/theme/typography"

interface EmptyStateProps {
  icon?: React.ReactNode
  title?: string
  message?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon, title, message, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}>
      {icon && (
        <div className={cn("w-12 h-12 flex items-center justify-center mb-3", colors.text.muted)}>
          {icon}
        </div>
      )}
      {title && (
        <h3 className={cn(typography.title.medium, colors.text.secondary, "mb-1")}>{title}</h3>
      )}
      {message && (
        <p className={cn(typography.body.small, colors.text.muted, "max-w-sm")}>{message}</p>
      )}
      {action && (
        <div className="mt-4">{action}</div>
      )}
    </div>
  )
}
