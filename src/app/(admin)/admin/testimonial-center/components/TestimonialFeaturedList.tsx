"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import type { Testimonial } from "@/types"

interface Props {
  featured: Testimonial[]
  renderTestimonialCard: (t: Testimonial, showActions?: boolean) => React.ReactNode
}

export default function TestimonialFeaturedList({ featured, renderTestimonialCard }: Props) {
  return (
    <div className="space-y-4">
      {featured.length === 0 ? (
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-8 text-center")}>
          <p className={cn(typography.body.small, colors.text.muted, "font-bold")}>Belum ada testimonial yang difeature.</p>
        </div>
      ) : featured.map(t => renderTestimonialCard(t))}
    </div>
  )
}
