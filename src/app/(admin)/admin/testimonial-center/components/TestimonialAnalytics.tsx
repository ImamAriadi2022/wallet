"use client"

import React from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import { Sparkles } from "lucide-react"
import type { Testimonial } from "@/types"

interface Props {
  testimonials: Testimonial[]
  ratingDistribution: number[]
  categoryCounts: Record<string, number>
}

export default function TestimonialAnalytics({
  testimonials, ratingDistribution, categoryCounts,
}: Props) {
  return (
    <div className="space-y-6">
      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Rating Distribution</h3>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(star => {
            const count = ratingDistribution[star - 1]
            const pct = testimonials.length > 0 ? (count / testimonials.length) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-3">
                <span className={cn(typography.body.small, colors.text.secondary, "font-bold w-8")}>{star} Star</span>
                <div className={cn("flex-1 h-5 bg-zinc-950", radius.full, "overflow-hidden")}>
                  <div className={cn("h-full bg-yellow-500", radius.full, "transition-all")} style={{ width: `${pct}%` }} />
                </div>
                <span className={cn(typography.body.small, colors.text.secondary, "font-bold w-10 text-right")}>{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Module Mentions</h3>
        <div className="space-y-2">
          {Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).map(([cat, count]) => {
            const pct = testimonials.length > 0 ? (count / testimonials.length) * 100 : 0
            return (
              <div key={cat} className="flex items-center gap-3">
                <span className={cn(typography.body.small, colors.text.secondary, "font-bold w-28")}>{cat}</span>
                <div className={cn("flex-1 h-5 bg-zinc-950", radius.full, "overflow-hidden")}>
                  <div className={cn("h-full bg-sky-500", radius.full, "transition-all")} style={{ width: `${pct}%` }} />
                </div>
                <span className={cn(typography.body.small, colors.text.secondary, "font-bold w-10 text-right")}>{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Sentiment Analysis (Mock)</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Positive", pct: 82, color: "bg-emerald-500" },
            { label: "Neutral", pct: 13, color: "bg-amber-500" },
            { label: "Negative", pct: 5, color: "bg-red-500" },
          ].map(s => (
            <div key={s.label} className={cn("p-4 bg-zinc-950", colors.border.DEFAULT, radius.xl, "text-center")}>
              <div className={cn("w-16 h-16", radius.full, s.color, "mx-auto flex items-center justify-center")}>
                <span className={cn(typography.headline.large, colors.text.inverse)}>{s.pct}%</span>
              </div>
              <span className={cn(typography.body.small, colors.text.secondary, "font-bold mt-2 block")}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-6 space-y-4")}>
        <h3 className={cn(typography.body.small, colors.text.inverse, "font-black uppercase tracking-wider")}>Admin Insights</h3>
        <div className="space-y-2">
          {(() => {
            const sorted = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])
            const insights: string[] = []
            if (sorted.length > 0) insights.push(`Most Loved Feature: ${sorted[0][0]} (${sorted[0][1]} testimonials)`)
            const highRating = testimonials.filter(t => t.rating >= 4)
            const pctHigh = testimonials.length > 0 ? Math.round((highRating.length / testimonials.length) * 100) : 0
            insights.push(`Positive Experience Rate: ${pctHigh}%`)
            const withSocial = testimonials.filter(t => t.socialMedia && t.socialMedia.length > 0 && !t.identityPreferences.hideSocialMedia).length
            insights.push(`Users Sharing Social Links: ${withSocial} users`)
            const successCount = testimonials.filter(t => t.isSuccessStory).length
            insights.push(`Success Stories: ${successCount} stories`)
            return insights.map((insight, idx) => (
              <div key={idx} className={cn("p-3 bg-zinc-950", colors.border.DEFAULT, radius.xl, "flex items-start gap-3")}>
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <p className={cn(typography.body.small, colors.text.inverse)}>{insight}</p>
              </div>
            ))
          })()}
        </div>
      </div>
    </div>
  )
}
