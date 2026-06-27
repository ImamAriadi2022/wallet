import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const list = {
  base: "divide-y divide-zinc-100 dark:divide-zinc-800",
  item: `flex items-center gap-4 px-4 py-3 ${colors.surface.DEFAULT} transition-colors`,
  hover: `hover:${colors.surface.hover} cursor-pointer`,
  active: `${colors.surface.active}`,
  header: `px-4 py-3 text-xs font-semibold uppercase tracking-wider ${colors.text.muted}`,
  empty: `flex flex-col items-center justify-center py-12 ${colors.text.muted}`,
}

export const menu = {
  base: `py-1 ${colors.background.card} ${radius.lg} shadow-lg border ${colors.border.DEFAULT} min-w-[200px]`,
  item: `flex items-center gap-3 px-4 py-2.5 text-sm ${colors.text.primary} hover:${colors.surface.hover} transition-colors cursor-pointer`,
  itemDanger: `flex items-center gap-3 px-4 py-2.5 text-sm ${colors.danger.text} hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer`,
  divider: `my-1 border-t ${colors.border.light}`,
  header: `px-4 py-2 text-xs font-semibold uppercase tracking-wider ${colors.text.muted}`,
  icon: "w-4 h-4 flex-shrink-0",
  shortcut: `ml-auto text-xs ${colors.text.muted}`,
  disabled: "opacity-40 cursor-not-allowed",
}

export const tab = {
  base: `flex items-center gap-2 px-4 py-2.5 text-sm font-medium ${colors.text.secondary} hover:${colors.text.primary} transition-colors border-b-2 border-transparent`,
  active: `${colors.primary.text} border-${colors.primary.DEFAULT}`,
  inactive: "border-transparent",
  underline: `border-b ${colors.border.DEFAULT} flex`,
  pills: `inline-flex rounded-lg ${colors.surface.secondary} p-1 gap-1`,
  pill: `px-4 py-2 text-sm font-medium rounded-md transition-colors`,
  pillActive: `${colors.background.card} shadow-sm ${colors.text.primary}`,
  pillInactive: `${colors.text.secondary} hover:${colors.text.primary}`,
}
