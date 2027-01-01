import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const button = {
  base: "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed",
  size: {
    sm: "px-3 py-1.5 text-xs h-8",
    md: "px-4 py-2 text-sm h-10",
    lg: "px-6 py-3 text-base h-12",
    xl: "px-8 py-4 text-lg h-14",
  },
  variant: {
    primary: "bg-[var(--accent)] text-[var(--primary-foreground)] hover:bg-[var(--accent-hover)] rounded-[8px]",
    secondary: "bg-[var(--surface-secondary)] text-[var(--text-primary)] border border-[var(--border)] hover:bg-[var(--border)] rounded-[8px]",
    outline: "border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--primary-foreground)] rounded-[8px]",
    ghost: "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] rounded-[8px]",
    danger: "bg-[var(--danger)] text-[var(--danger-foreground)] hover:opacity-90 rounded-[8px]",
    success: "bg-[var(--success)] text-[var(--success-foreground)] hover:opacity-90 rounded-[8px]",
    warning: "bg-[var(--warning)] text-[var(--warning-foreground)] hover:opacity-90 rounded-[8px]",
  },
  icon: {
    only: "p-2",
    left: "flex-row",
    right: "flex-row-reverse",
  },
  group: "inline-flex -space-x-px",
  groupItem: "first:rounded-l-lg last:rounded-r-lg rounded-none",
}

export const buttonVariants = ["primary", "secondary", "outline", "ghost", "danger", "success", "warning"] as const
export const buttonSizes = ["sm", "md", "lg", "xl"] as const
