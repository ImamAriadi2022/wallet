import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const button = {
  base: "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]",
  size: {
    sm: "px-4 py-2 text-xs h-9",
    md: "px-5 py-2.5 text-sm h-11",
    lg: "px-6 py-3 text-base h-12",
    xl: "px-8 py-4 text-lg h-14",
  },
  variant: {
    primary: `${colors.primary.bg} ${colors.text.inverse} ${colors.primary.hover} ${radius.button} shadow-sm hover:shadow-md`,
    secondary: "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700",
    outline: `border-2 ${colors.primary.border} ${colors.primary.text} hover:${colors.primary.bg} hover:${colors.text.inverse} ${radius.button}`,
    ghost: `${colors.primary.text} hover:${colors.surface.hover} ${radius.button}`,
    danger: `${colors.danger.bg} ${colors.text.inverse} ${colors.danger.hover} ${radius.button} shadow-sm`,
    success: `${colors.success.bg} ${colors.text.inverse} ${colors.success.hover} ${radius.button} shadow-sm`,
    warning: `${colors.warning.bg} ${colors.text.inverse} ${colors.warning.hover} ${radius.button} shadow-sm`,
    gradient: "bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md hover:shadow-lg",
  },
  icon: {
    only: "p-2.5 rounded-full",
    left: "flex-row",
    right: "flex-row-reverse",
  },
  floating: `fixed bottom-20 right-4 ${radius.full} shadow-lg shadow-violet-500/25 z-30`,
}

export const buttonVariants = ["primary", "secondary", "outline", "ghost", "danger", "success", "warning", "gradient"] as const
export const buttonSizes = ["sm", "md", "lg", "xl"] as const
