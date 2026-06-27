import { colors } from "../theme/colors"
import { shadows } from "../theme/shadows"
import { spacing } from "../theme/spacing"

const zIndex = {
  navbar: "z-40",
}

export const navbar = {
  base: `${spacing.height.navbar} ${colors.background.header} ${shadows.navbar} fixed top-0 left-0 right-0 ${zIndex.navbar} flex items-center justify-between px-4 md:px-6`,
  brand: "flex items-center gap-3",
  logo: "h-8 w-8",
  title: "text-lg font-semibold tracking-tight",
  actions: "flex items-center gap-2",
  search: "hidden md:flex items-center gap-2 flex-1 max-w-md mx-4",
  divider: `h-6 w-px ${colors.border.DEFAULT}`,
  badge: "absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full flex items-center justify-center",
  badgeCount: "text-[10px] text-white font-bold",
  mobileMenu: "md:hidden",
}
