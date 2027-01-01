import { colors } from "../theme/colors"
import { radius } from "../theme/radius"
import { typography } from "../theme/typography"

export const inputGroup = {
  base: "flex items-center",
  left: `${radius.input} rounded-r-none`,
  right: `${radius.input} rounded-l-none`,
  center: "rounded-none",
}

export const currency = {
  prefix: `inline-flex items-center px-3 ${colors.surface.secondary} border ${colors.border.DEFAULT} border-r-0 ${radius.input} rounded-r-none ${typography.label.large} ${colors.text.secondary}`,
  input: `${radius.input} rounded-l-none`,
}

export const amount = {
  base: `${typography.numeric} ${typography.title.large}`,
  positive: `${colors.success.text}`,
  negative: `${colors.danger.text}`,
  neutral: `${colors.text.primary}`,
}

export const search = {
  base: `w-full pl-10 pr-4 py-3 text-sm border ${colors.border.DEFAULT} ${colors.background.card} ${colors.text.primary} ${radius.input} transition-all duration-200 focus:outline-none ${colors.border.focus} ${colors.primary.ring}`,
  icon: `absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${colors.text.muted}`,
  clear: `absolute right-3 top-1/2 -translate-y-1/2 ${colors.text.muted} hover:text-[var(--text-primary)]`,
}
