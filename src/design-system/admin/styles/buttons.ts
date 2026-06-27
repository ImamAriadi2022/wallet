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
    primary: `${colors.primary.bg} ${colors.text.inverse} ${colors.primary.hover} ${radius.button}`,
    secondary: `${colors.secondary.bg} ${colors.text.inverse} ${colors.secondary.hover} ${radius.button}`,
    outline: `border ${colors.primary.border} ${colors.primary.text} hover:${colors.primary.bg} hover:${colors.text.inverse} ${radius.button}`,
    ghost: `${colors.primary.text} hover:${colors.surface.hover} ${radius.button}`,
    danger: `${colors.danger.bg} ${colors.text.inverse} ${colors.danger.hover} ${radius.button}`,
    success: `${colors.success.bg} ${colors.text.inverse} ${colors.success.hover} ${radius.button}`,
    warning: `${colors.warning.bg} ${colors.text.inverse} ${colors.warning.hover} ${radius.button}`,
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
