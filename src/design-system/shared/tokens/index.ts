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
  primary: "bg-[var(--accent)]",
  primaryLight: "bg-[var(--accent-subtle)]",
  success: "bg-[var(--success)]",
  danger: "bg-[var(--danger)]",
  warning: "bg-[var(--warning)]",
  info: "bg-[var(--info)]",
  card: "bg-[var(--surface)]",
  glass: "bg-[var(--surface)]/90 backdrop-blur-md",
}
