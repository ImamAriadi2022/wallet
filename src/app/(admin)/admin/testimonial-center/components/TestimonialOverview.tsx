"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import {
  MessageSquareQuote, Eye, ThumbsUp, Star, ThumbsDown,
  Users, Check, Target, TrendingUp,
} from "lucide-react"
import type { Testimonial, AdminUser } from "@/types"

interface Props {
  testimonials: Testimonial[]
  published: Testimonial[]
  pending: Testimonial[]
  rejected: Testimonial[]
  featured: Testimonial[]
  avgRating: string | "N/A"
  adminUsers: AdminUser[]
  usersAlreadySubmitted: number
  eligibleUsers: number
  participationRate: number
  renderTestimonialCard: (t: Testimonial, showActions?: boolean) => React.ReactNode
}

export default function TestimonialOverview({
  testimonials, published, pending, rejected, featured,
  avgRating, adminUsers, usersAlreadySubmitted, eligibleUsers,
  participationRate, renderTestimonialCard,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-3")}>
          <MessageSquareQuote className="w-5 h-5 text-sky-400" />
          <div><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Total</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{testimonials.length}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-3")}>
          <Eye className="w-5 h-5 text-emerald-400" />
          <div><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Published</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{published.length}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-3")}>
          <ThumbsUp className="w-5 h-5 text-amber-400" />
          <div><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Pending Review</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{pending.length}</h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-3")}>
          <Star className="w-5 h-5 text-yellow-400" />
          <div><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Avg Rating</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{avgRating} <span className={cn(typography.body.medium, colors.text.secondary)}>/5</span></h3></div>
        </div>
        <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-3")}>
          <ThumbsDown className="w-5 h-5 text-red-400" />
          <div><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Rejected</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{rejected.length}</h3></div>
        </div>
      </div>

      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Latest Testimonials</h3>
        {testimonials.slice(0, 3).map(t => renderTestimonialCard(t))}
      </div>

      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Participation Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={cn("bg-zinc-950", colors.border.DEFAULT, radius["2xl"], "p-5")}>
            <Users className="w-5 h-5 text-sky-400" />
            <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Total User</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{adminUsers.length}</h3></div>
          </div>
          <div className={cn("bg-zinc-950", colors.border.DEFAULT, radius["2xl"], "p-5")}>
            <Check className="w-5 h-5 text-emerald-400" />
            <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Sudah Testimoni</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{usersAlreadySubmitted}</h3></div>
          </div>
          <div className={cn("bg-zinc-950", colors.border.DEFAULT, radius["2xl"], "p-5")}>
            <Target className="w-5 h-5 text-amber-400" />
            <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Eligible</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{eligibleUsers}</h3></div>
          </div>
          <div className={cn("bg-zinc-950", colors.border.DEFAULT, radius["2xl"], "p-5")}>
            <TrendingUp className="w-5 h-5 text-violet-400" />
            <div className="mt-3"><span className={cn("text-[9px] uppercase font-black", colors.text.muted)}>Partisipasi</span><h3 className={cn(typography.headline.large, colors.text.inverse, "mt-1")}>{participationRate}%</h3></div>
          </div>
        </div>
      </div>
    </div>
  )
}
