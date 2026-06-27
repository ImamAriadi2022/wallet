import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const form = {
  group: "space-y-1.5",
  label: `block text-sm font-medium ${colors.text.primary} mb-1`,
  required: "text-red-500 ml-0.5",
  helper: `text-xs ${colors.text.muted} mt-1`,
  error: "text-xs text-red-600 dark:text-red-400 mt-1",
  disabled: "opacity-50 cursor-not-allowed",
}

export const input = {
  base: `w-full px-4 py-3 text-sm border ${colors.border.DEFAULT} ${colors.background.card} ${colors.text.primary} ${radius.input} transition-all duration-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none ${colors.border.focus} ${colors.primary.ring}`,
  variant: {
    default: "",
    filled: `bg-zinc-100 dark:bg-zinc-800 border-transparent focus:bg-white dark:focus:bg-zinc-900`,
    flushed: "border-0 border-b-2 rounded-none px-0",
    search: `pl-10 ${radius.button}`,
  },
  size: {
    sm: "h-9 text-xs",
    md: "h-11 text-sm",
    lg: "h-13 text-base",
  },
  error: `border-red-500 focus:border-red-500 focus:ring-red-500`,
  disabled: "bg-zinc-100 dark:bg-zinc-800 cursor-not-allowed",
  addon: "inline-flex items-center px-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700",
  addonLeft: "rounded-l-xl border-r-0",
  addonRight: "rounded-r-xl border-l-0",
}

export const select = {
  base: `appearance-none w-full px-4 py-3 pr-10 text-sm border ${colors.border.DEFAULT} ${colors.background.card} ${radius.input} focus:outline-none ${colors.border.focus} ${colors.primary.ring}`,
}

export const checkbox = {
  base: `rounded border-zinc-300 dark:border-zinc-600 text-violet-600 focus:ring-violet-500 focus:ring-offset-0`,
}

export const radio = {
  base: `border-zinc-300 dark:border-zinc-600 text-violet-600 focus:ring-violet-500`,
}

export const toggle = {
  base: "relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900",
  active: "bg-violet-600",
  inactive: "bg-zinc-200 dark:bg-zinc-700",
  thumb: "inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform",
  thumbActive: "translate-x-6",
  thumbInactive: "translate-x-0.5",
}

export const textarea = {
  base: `w-full px-4 py-3 text-sm border ${colors.border.DEFAULT} ${colors.background.card} ${colors.text.primary} ${radius.input} transition-all duration-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none ${colors.border.focus} ${colors.primary.ring} resize-y min-h-[100px]`,
}
