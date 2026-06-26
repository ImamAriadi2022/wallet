"use client"

import React from "react"
import type { Testimonial } from "@/types"

interface Props {
  successStories: Testimonial[]
  renderTestimonialCard: (t: Testimonial, showActions?: boolean) => React.ReactNode
}

export default function TestimonialSuccessStories({ successStories, renderTestimonialCard }: Props) {
  return (
    <div className="space-y-4">
      {successStories.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-xs text-zinc-500 font-bold">Belum ada success story.</p>
        </div>
      ) : successStories.map(t => renderTestimonialCard(t))}
    </div>
  )
}
