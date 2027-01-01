import { colors } from "../theme/colors"
import { shadows } from "../theme/shadows"
import { spacing } from "../theme/spacing"

const zIndex = {
  sidebar: "z-30",
  overlay: "z-40",
}

export const sidebar = {
  base: `${spacing.width.sidebar} ${colors.background.sidebar} ${shadows.sidebar} fixed left-0 top-0 bottom-0 ${zIndex.sidebar} flex flex-col transition-all duration-300`,
  collapsed: `${spacing.width.sidebarCollapsed}`,
  header: `${spacing.height.navbar} flex items-center gap-3 px-4 border-b ${colors.border.DEFAULT}`,
  logo: "h-8 w-8 flex-shrink-0",
  brandName: "text-base font-bold tracking-tight truncate",
  nav: "flex-1 overflow-y-auto px-3 py-4 space-y-1",
  item: "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-[8px] transition-colors duration-150 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]",
  itemActive: "bg-[var(--accent-subtle)] text-[var(--accent)]",
  itemIcon: "w-5 h-5 flex-shrink-0",
  sectionLabel: `px-3 py-2 text-xs font-semibold uppercase tracking-wider ${colors.text.muted}`,
  footer: `px-4 py-4 border-t ${colors.border.DEFAULT}`,
  toggle: `absolute -right-3 top-16 h-6 w-6 ${colors.background.card} border ${colors.border.DEFAULT} rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:shadow transition-shadow`,
  overlay: `${zIndex.overlay} fixed inset-0 ${colors.background.overlay} lg:hidden`,
  mobile: "fixed inset-y-0 left-0 z-40 w-64",
}
