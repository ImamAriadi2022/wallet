"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { typography } from "@/design-system/desktop/user/theme/typography"
import { shadows } from "@/design-system/desktop/user/theme/shadows"

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helper?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

export function Input({
  label,
  error,
  helper,
  leftIcon,
  rightIcon,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-")

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className={`block ${typography.label.large} ${colors.text.primary}`}>
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-400">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          className={cn(
            `w-full px-3 py-2 ${typography.body.medium} ${radius.input} border ${colors.border.DEFAULT} ${colors.background.card} ${colors.text.primary} transition-colors duration-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none ${colors.border.focus} focus:${shadows.focus}`,
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            error && `${colors.danger.border} focus:${colors.danger.border} ${colors.danger.ring}`,
            props.disabled && `${colors.surface.secondary} cursor-not-allowed`,
            className,
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400">
            {rightIcon}
          </div>
        )}
      </div>
      {error && <p className={`text-xs ${colors.danger.text} dark:text-red-400`}>{error}</p>}
      {helper && !error && <p className={`text-xs ${colors.text.secondary}`}>{helper}</p>}
    </div>
  )
}
