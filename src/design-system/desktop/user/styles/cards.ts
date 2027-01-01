import { colors } from "../theme/colors"
import { radius } from "../theme/radius"
import { shadows } from "../theme/shadows"

const cardHoverStyle = "hover:bg-[var(--surface-secondary)] hover:border-[var(--separator)] transition-colors duration-150 cursor-pointer"

export const card = {
  base: `${colors.background.card} ${radius.card} ${shadows.card} overflow-hidden`,
  padding: {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
    xl: "p-8",
  },
  header: `px-6 py-4 border-b ${colors.border.DEFAULT}`,
  body: "p-6",
  footer: `px-6 py-4 border-t ${colors.border.DEFAULT} ${colors.surface.secondary}`,
  hover: cardHoverStyle,
  variant: {
    elevated: `${shadows.lg}`,
    outlined: `border ${colors.border.DEFAULT}`,
    flat: "shadow-none",
    gradient: `${colors.surface.card}`,
    interactive: `${shadows.card} cursor-pointer ${cardHoverStyle}`,
    compact: "p-3 space-y-1",
  },
  stat: "flex items-center gap-4 p-4",
  statValue: "text-2xl font-bold tracking-tight",
  statLabel: `text-sm ${colors.text.muted}`,
  divider: `my-4 border-t ${colors.border.light}`,
}

export const cardVariants = ["elevated", "outlined", "flat", "gradient", "interactive", "compact"] as const
