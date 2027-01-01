"use client"

import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success" | "warning"
type ButtonSize = "sm" | "md" | "lg" | "xl"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: React.ReactNode
  iconPosition?: "left" | "right"
  href?: string
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: `${colors.primary.bg} text-[var(--primary-foreground)] ${colors.primary.hover} ${colors.primary.ring}`,
  secondary: "bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)] hover:bg-[var(--border)]",
  outline: "border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--primary-foreground)]",
  ghost: `${colors.primary.text} ${colors.surface.hover}`,
  danger: `${colors.danger.bg} text-[var(--danger-foreground)] ${colors.danger.hover} ${colors.danger.ring}`,
  success: `${colors.success.bg} text-[var(--success-foreground)] ${colors.success.hover} ${colors.success.ring}`,
  warning: `${colors.warning.bg} text-[var(--warning-foreground)] ${colors.warning.hover} ${colors.warning.ring}`,
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: `px-3 py-1.5 text-xs h-8 ${radius.button}`,
  md: `px-4 py-2 text-sm h-10 ${radius.button}`,
  lg: `px-6 py-3 text-base h-12 ${radius.button}`,
  xl: `px-8 py-4 text-lg h-14 ${radius.button}`,
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  icon,
  iconPosition = "left",
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
        variantStyles[variant],
        sizeStyles[size],
        icon && !children && "p-2",
        iconPosition === "right" && "flex-row-reverse",
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon ? (
        <span className="w-4 h-4">{icon}</span>
      ) : null}
      {children}
    </button>
  )
}
