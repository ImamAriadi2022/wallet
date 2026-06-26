"use client"

import React from "react"
import type { Testimonial } from "@/types"

interface Props {
  published: Testimonial[]
  renderTestimonialCard: (t: Testimonial, showActions?: boolean) => React.ReactNode
}

export default function TestimonialPublishedList({ published, renderTestimonialCard }: Props) {
  return (
    <div className="space-y-4">
      {published.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-xs text-zinc-500 font-bold">Belum ada testimonial yang dipublikasikan.</p>
        </div>
      ) : published.map(t => renderTestimonialCard(t))}
    </div>
  )
}
