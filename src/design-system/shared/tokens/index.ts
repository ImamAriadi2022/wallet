export const tokens = {
  transition: {
    fast: "transition-all duration-150 ease-in-out",
    normal: "transition-all duration-200 ease-in-out",
    slow: "transition-all duration-300 ease-in-out",
  },
  opacity: {
    disabled: "opacity-50 cursor-not-allowed",
    hidden: "opacity-0",
    visible: "opacity-100",
  },
  cursor: {
    pointer: "cursor-pointer",
    default: "cursor-default",
    notAllowed: "cursor-not-allowed",
    wait: "cursor-wait",
  },
  overflow: {
    auto: "overflow-auto",
    hidden: "overflow-hidden",
    scroll: "overflow-y-auto",
  },
  truncate: "truncate",
  select: {
    none: "select-none",
    text: "select-text",
  },
  pointer: {
    none: "pointer-events-none",
    auto: "pointer-events-auto",
  },
} as const

export const gradients = {
  primary: "bg-gradient-to-r from-violet-600 to-indigo-600",
  primaryLight: "bg-gradient-to-r from-violet-500 to-indigo-500",
  success: "bg-gradient-to-r from-green-500 to-emerald-600",
  danger: "bg-gradient-to-r from-red-500 to-rose-600",
  warning: "bg-gradient-to-r from-amber-500 to-orange-600",
  info: "bg-gradient-to-r from-blue-500 to-cyan-500",
  card: "bg-gradient-to-br from-white to-violet-50 dark:from-zinc-900 dark:to-zinc-800",
  glass: "bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl",
}
