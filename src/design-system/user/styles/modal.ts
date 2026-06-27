import { colors } from "../theme/colors"
import { radius } from "../theme/radius"
import { shadows } from "../theme/shadows"
import { zIndex } from "../theme/z-index"

export const modal = {
  overlay: `${zIndex.overlay} fixed inset-0 ${colors.background.overlay} backdrop-blur-sm`,
  base: `${zIndex.modal} fixed inset-0 flex items-center justify-center p-4`,
  content: `${colors.background.card} ${radius.dialog} ${shadows.modal} w-full mx-auto max-h-[90vh] overflow-y-auto`,
  size: {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-full mx-4",
  },
  header: "flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-700 sticky top-0 bg-white dark:bg-zinc-900",
  title: "text-lg font-semibold text-zinc-900 dark:text-zinc-100",
  close: `p-1 ${colors.text.muted} hover:${colors.text.primary} hover:${colors.surface.hover} rounded-lg transition-colors`,
  body: "px-6 py-4",
  footer: "flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-200 dark:border-zinc-700",
  animation: "animate-in fade-in zoom-in-95 duration-200",
}

export const sheet = {
  overlay: `${zIndex.overlay} fixed inset-0 ${colors.background.overlay}`,
  base: `${zIndex.modal} fixed inset-y-0 right-0 flex`,
  content: `${colors.background.card} h-full w-full max-w-md shadow-xl overflow-y-auto`,
  header: "flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-700",
  title: "text-lg font-semibold",
  close: `p-1 ${colors.text.muted} hover:${colors.text.primary} rounded-lg`,
  body: "px-6 py-4",
  footer: "px-6 py-4 border-t border-zinc-200 dark:border-zinc-700",
}

export const bottomSheet = {
  overlay: `${zIndex.overlay} fixed inset-0 ${colors.background.overlay}`,
  base: `${zIndex.modal} fixed inset-x-0 bottom-0 flex items-end justify-center`,
  content: `${colors.background.card} ${radius["2xl"]} rounded-b-none w-full max-w-lg mx-auto max-h-[80vh] overflow-y-auto`,
  handle: "w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600 mx-auto mt-3 mb-2",
  header: "flex items-center justify-between px-6 py-3",
  title: "text-base font-semibold",
  body: "px-6 py-3",
}
