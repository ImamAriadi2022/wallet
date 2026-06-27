import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const form = {
  group: "space-y-1",
  label: "block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1",
  required: "text-red-500 ml-0.5",
  helper: "text-xs text-zinc-500 dark:text-zinc-400 mt-1",
  error: "text-xs text-red-600 dark:text-red-400 mt-1",
  disabled: "opacity-50 cursor-not-allowed",
}

export const input = {
  base: `w-full px-3 py-2 text-sm border ${colors.border.DEFAULT} ${colors.background.card} text-zinc-900 dark:text-zinc-100 ${radius.input} transition-colors duration-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none ${colors.border.focus} ${colors.primary.ring}`,
  variant: {
    default: "",
    filled: `bg-zinc-100 dark:bg-zinc-800 border-transparent`,
    flushed: "border-0 border-b-2 rounded-none px-0",
    search: `pl-10 ${radius.button}`,
  },
  size: {
    sm: "h-8 text-xs",
    md: "h-10 text-sm",
    lg: "h-12 text-base",
  },
  error: `border-red-500 focus:border-red-500 focus:ring-red-500`,
  disabled: "bg-zinc-100 dark:bg-zinc-800 cursor-not-allowed",
  addon: "inline-flex items-center px-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700",
  addonLeft: "rounded-l-lg border-r-0",
  addonRight: "rounded-r-lg border-l-0",
}

export const select = {
  base: `appearance-none w-full px-3 py-2 pr-8 text-sm border ${colors.border.DEFAULT} ${colors.background.card} ${radius.input} focus:outline-none ${colors.border.focus} ${colors.primary.ring}`,
}

export const checkbox = {
  base: `rounded border-zinc-300 dark:border-zinc-600 text-violet-600 focus:ring-violet-500`,
}

export const radio = {
  base: `border-zinc-300 dark:border-zinc-600 text-violet-600 focus:ring-violet-500`,
}

export const toggle = {
  base: "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2",
  active: "bg-violet-600",
  inactive: "bg-zinc-200 dark:bg-zinc-700",
  thumb: "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
  thumbActive: "translate-x-6",
  thumbInactive: "translate-x-0.5",
}
