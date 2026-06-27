import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const table = {
  base: `w-full text-sm text-left`,
  header: `text-xs font-medium uppercase tracking-wider ${colors.text.muted} ${colors.surface.secondary}`,
  headerCell: "px-4 py-3",
  body: "divide-y divide-zinc-200 dark:divide-zinc-700",
  row: {
    base: `${colors.surface.DEFAULT} transition-colors`,
    hover: `hover:${colors.surface.hover}`,
    striped: `even:${colors.surface.secondary}`,
    selected: `${colors.surface.active}`,
  },
  cell: "px-4 py-3 whitespace-nowrap",
  wrapper: `${radius.lg} border ${colors.border.DEFAULT} overflow-hidden`,
  empty: `text-center py-12 ${colors.text.muted}`,
  loading: `text-center py-12`,
  pagination: `flex items-center justify-between px-4 py-3 border-t ${colors.border.DEFAULT}`,
  sortable: "cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100",
  sortIcon: "inline-block ml-1 w-3 h-3",
}
