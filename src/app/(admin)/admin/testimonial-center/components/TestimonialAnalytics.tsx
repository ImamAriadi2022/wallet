"use client"

import React from "react"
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
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Rating Distribution</h3>
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map(star => {
            const count = ratingDistribution[star - 1]
            const pct = testimonials.length > 0 ? (count / testimonials.length) * 100 : 0
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="text-xs font-bold text-zinc-400 w-8">{star} Star</span>
                <div className="flex-1 h-5 bg-zinc-950 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs font-bold text-zinc-400 w-10 text-right">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Module Mentions</h3>
        <div className="space-y-2">
          {Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).map(([cat, count]) => {
            const pct = testimonials.length > 0 ? (count / testimonials.length) * 100 : 0
            return (
              <div key={cat} className="flex items-center gap-3">
                <span className="text-xs font-bold text-zinc-400 w-28">{cat}</span>
                <div className="flex-1 h-5 bg-zinc-950 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs font-bold text-zinc-400 w-10 text-right">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Sentiment Analysis (Mock)</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Positive", pct: 82, color: "bg-emerald-500" },
            { label: "Neutral", pct: 13, color: "bg-amber-500" },
            { label: "Negative", pct: 5, color: "bg-red-500" },
          ].map(s => (
            <div key={s.label} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
              <div className={`w-16 h-16 rounded-full ${s.color} mx-auto flex items-center justify-center`}>
                <span className="text-xl font-black text-white">{s.pct}%</span>
              </div>
              <span className="text-xs font-bold text-zinc-400 mt-2 block">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Admin Insights</h3>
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
              <div key={idx} className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <p className="text-xs text-white">{insight}</p>
              </div>
            ))
          })()}
        </div>
      </div>
    </div>
  )
}
