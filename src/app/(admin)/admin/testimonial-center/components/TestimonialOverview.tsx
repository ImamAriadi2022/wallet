"use client"

import React from "react"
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
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <MessageSquareQuote className="w-5 h-5 text-sky-400" />
          <div><span className="text-[9px] uppercase font-black text-zinc-500">Total</span><h3 className="text-2xl font-black text-white mt-1">{testimonials.length}</h3></div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <Eye className="w-5 h-5 text-emerald-400" />
          <div><span className="text-[9px] uppercase font-black text-zinc-500">Published</span><h3 className="text-2xl font-black text-white mt-1">{published.length}</h3></div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <ThumbsUp className="w-5 h-5 text-amber-400" />
          <div><span className="text-[9px] uppercase font-black text-zinc-500">Pending Review</span><h3 className="text-2xl font-black text-white mt-1">{pending.length}</h3></div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <Star className="w-5 h-5 text-yellow-400" />
          <div><span className="text-[9px] uppercase font-black text-zinc-500">Avg Rating</span><h3 className="text-2xl font-black text-white mt-1">{avgRating} <span className="text-sm text-zinc-500">/5</span></h3></div>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
          <ThumbsDown className="w-5 h-5 text-red-400" />
          <div><span className="text-[9px] uppercase font-black text-zinc-500">Rejected</span><h3 className="text-2xl font-black text-white mt-1">{rejected.length}</h3></div>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Latest Testimonials</h3>
        {testimonials.slice(0, 3).map(t => renderTestimonialCard(t))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-black text-white uppercase tracking-wider">Participation Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
            <Users className="w-5 h-5 text-sky-400" />
            <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Total User</span><h3 className="text-2xl font-black text-white mt-1">{adminUsers.length}</h3></div>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
            <Check className="w-5 h-5 text-emerald-400" />
            <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Sudah Testimoni</span><h3 className="text-2xl font-black text-white mt-1">{usersAlreadySubmitted}</h3></div>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
            <Target className="w-5 h-5 text-amber-400" />
            <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Eligible</span><h3 className="text-2xl font-black text-white mt-1">{eligibleUsers}</h3></div>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
            <TrendingUp className="w-5 h-5 text-violet-400" />
            <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Partisipasi</span><h3 className="text-2xl font-black text-white mt-1">{participationRate}%</h3></div>
          </div>
        </div>
      </div>
    </div>
  )
}
