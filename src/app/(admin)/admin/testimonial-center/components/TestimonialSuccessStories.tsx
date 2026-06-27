"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import type { Testimonial } from "@/types"

interface Props {
  successStories: Testimonial[]
  renderTestimonialCard: (t: Testimonial, showActions?: boolean) => React.ReactNode
}

export default function TestimonialSuccessStories({ successStories, renderTestimonialCard }: Props) {
  return (
    <div className="space-y-4">
      {successStories.length === 0 ? (
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-8 text-center")}>
          <p className={cn(typography.body.small, colors.text.muted, "font-bold")}>Belum ada success story.</p>
        </div>
      ) : successStories.map(t => renderTestimonialCard(t))}
    </div>
  )
}
