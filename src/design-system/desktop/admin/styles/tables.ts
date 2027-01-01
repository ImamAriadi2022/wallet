import { colors } from "../theme/colors"
import { radius } from "../theme/radius"

export const table = {
  base: `w-full text-sm text-left`,
  header: `text-xs font-medium uppercase tracking-wider ${colors.text.muted} ${colors.surface.secondary}`,
  headerCell: "px-4 py-3",
  body: "divide-y divide-[var(--border)]",
  row: {
    base: `${colors.surface.DEFAULT} transition-colors`,
    hover: "hover:bg-[var(--surface-secondary)]",
    striped: "even:bg-[var(--surface-secondary)]/50",
    selected: `${colors.surface.active}`,
  },
  cell: "px-4 py-3 whitespace-nowrap",
  wrapper: `${radius.lg} border ${colors.border.DEFAULT} overflow-hidden`,
  empty: `text-center py-12 ${colors.text.muted}`,
  loading: `text-center py-12`,
  pagination: `flex items-center justify-between px-4 py-3 border-t ${colors.border.DEFAULT}`,
  sortable: "cursor-pointer hover:text-[var(--text-primary)]",
  sortIcon: "inline-block ml-1 w-3 h-3",
}
