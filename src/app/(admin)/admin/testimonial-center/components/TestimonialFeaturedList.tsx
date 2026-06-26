"use client"

import React from "react"
import type { Testimonial } from "@/types"

interface Props {
  featured: Testimonial[]
  renderTestimonialCard: (t: Testimonial, showActions?: boolean) => React.ReactNode
}

export default function TestimonialFeaturedList({ featured, renderTestimonialCard }: Props) {
  return (
    <div className="space-y-4">
      {featured.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-xs text-zinc-500 font-bold">Belum ada testimonial yang difeature.</p>
        </div>
      ) : featured.map(t => renderTestimonialCard(t))}
    </div>
  )
}
