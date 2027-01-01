import { colors } from "../theme/colors"
import { radius } from "../theme/radius"
import { shadows } from "../theme/shadows"
import { zIndex } from "../theme/z-index"

export const dialog = {
  overlay: `${zIndex.overlay} fixed inset-0 ${colors.background.overlay} backdrop-blur-sm`,
  base: `${zIndex.modal} fixed inset-0 flex items-center justify-center p-4`,
  content: `${colors.background.card} ${radius.dialog} ${shadows.modal} w-full max-w-lg mx-auto max-h-[90vh] overflow-y-auto`,
  size: {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-full mx-4",
  },
  header: "flex items-center justify-between px-6 py-4 border-b border-[var(--border)]",
  title: "text-lg font-semibold text-[var(--text-primary)]",
  close: "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors",
  body: "px-6 py-4",
  footer: "flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--border)]",
  animation: "animate-in fade-in zoom-in-95 duration-200",
}

export const drawer = {
  overlay: `${zIndex.overlay} fixed inset-0 ${colors.background.overlay}`,
  base: `${zIndex.modal} fixed inset-y-0 right-0 flex`,
  content: `${colors.background.card} h-full w-full max-w-md shadow-[var(--shadow-modal)] overflow-y-auto`,
  header: "flex items-center justify-between px-6 py-4 border-b border-[var(--border)]",
  title: "text-lg font-semibold text-[var(--text-primary)]",
  close: "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors",
  body: "px-6 py-4",
  footer: "px-6 py-4 border-t border-[var(--border)]",
}
