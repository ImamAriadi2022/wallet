import { colors } from "../theme/colors"
import { radius } from "../theme/radius"
import { shadows } from "../theme/shadows"

const cardHoverStyle = "hover:border-[var(--separator)] hover:bg-[var(--surface-secondary)] transition-colors duration-150"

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
  footer: `px-6 py-4 border-t ${colors.border.DEFAULT}`,
  hover: cardHoverStyle,
  variant: {
    elevated: `${shadows.lg}`,
    outlined: `border ${colors.border.DEFAULT}`,
    flat: "shadow-none",
    interactive: `${shadows.card} cursor-pointer ${cardHoverStyle}`,
  },
  stat: "flex items-center gap-4 p-4",
  statValue: "text-2xl font-bold tracking-tight",
  statLabel: `text-sm ${colors.text.muted}`,
}

export const cardVariants = ["elevated", "outlined", "flat", "interactive"] as const
