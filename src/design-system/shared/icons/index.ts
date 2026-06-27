import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"

type IconSize = "sm" | "md" | "lg" | "xl"

export const iconSizes: Record<IconSize, string> = {
  sm: "w-3.5 h-3.5",
  md: "w-4 h-4",
  lg: "w-5 h-5",
  xl: "w-6 h-6",
}

export function getIconSize(size: IconSize = "md"): string {
  return iconSizes[size]
}

export type { IconSize }
