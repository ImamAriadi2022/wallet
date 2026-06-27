"use client"

import React, { useState } from "react"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/admin/theme/colors"
import { radius } from "@/design-system/desktop/admin/theme/radius"
import { typography } from "@/design-system/desktop/admin/theme/typography"
import { shadows } from "@/design-system/desktop/admin/theme/shadows"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageSquareQuote, Star, ThumbsUp, ThumbsDown, BarChart3,
  Trash2, Check, Eye, Archive,
  Sparkles, Target, TrendingUp, Users,
} from "lucide-react"
import type { Testimonial, TestimonialStatus } from "@/types"
import TestimonialOverview from "./TestimonialOverview"
import TestimonialPendingList from "./TestimonialPendingList"
import TestimonialPublishedList from "./TestimonialPublishedList"
import TestimonialFeaturedList from "./TestimonialFeaturedList"
import TestimonialAnalytics from "./TestimonialAnalytics"
import TestimonialSuccessStories from "./TestimonialSuccessStories"

type TbTab = "overview" | "pending" | "published" | "featured" | "analytics" | "success-stories"

export default function TestimonialCenter() {
  const { testimonials, updateTestimonialStatus, updateTestimonial, deleteTestimonial, adminUsers } = useApp()

  const [activeTab, setActiveTab] = useState<TbTab>("overview")
  const [modalingTestimonial, setModalingTestimonial] = useState<string | null>(null)
  const [moderationNote, setModerationNote] = useState("")

  const published = testimonials.filter(t => t.status === "PUBLISHED")
  const pending = testimonials.filter(t => t.status === "SUBMITTED" || t.status === "UNDER_REVIEW")
  const rejected = testimonials.filter(t => t.status === "REJECTED")
  const featured = testimonials.filter(t => t.isFeatured)
  const successStories = testimonials.filter(t => t.isSuccessStory)
  const avgRating = testimonials.length > 0 ? (testimonials.reduce((s, t) => s + t.rating, 0) / testimonials.length).toFixed(1) : "N/A"

  const ratingDistribution = [0, 0, 0, 0, 0]
  testimonials.forEach(t => { if (t.rating >= 1 && t.rating <= 5) ratingDistribution[t.rating - 1]++ })

  const uniqueUserIds = new Set(testimonials.map(t => t.userId))
  const usersAlreadySubmitted = testimonials.filter(t => t.status !== "ARCHIVED").length > 0 ? uniqueUserIds.size : 0
  const eligibleUsers = Math.max(0, adminUsers.length - usersAlreadySubmitted)
  const participationRate = adminUsers.length > 0 ? Math.round((usersAlreadySubmitted / adminUsers.length) * 100) : 0

  const categoryCounts: Record<string, number> = {}
  testimonials.forEach(t => { categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1 })

  const subTabs: { id: TbTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "pending", label: "Pending Review", icon: ThumbsUp, badge: pending.length },
    { id: "published", label: "Published", icon: Eye, badge: published.length },
    { id: "featured", label: "Featured", icon: Sparkles, badge: featured.length },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "success-stories", label: "Success Stories", icon: Target, badge: successStories.length },
  ]

  const handleModerate = (id: string, status: TestimonialStatus) => {
    updateTestimonialStatus(id, status)
    if (moderationNote.trim()) {
      updateTestimonial(id, { moderationNote: moderationNote.trim() })
    }
    setModalingTestimonial(null)
    setModerationNote("")
  }

  const renderTestimonialCard = (t: Testimonial, showActions = true) => (
    <div key={t.id} className={cn(colors.background.card, colors.border.DEFAULT, radius["2xl"], "p-5 space-y-4")}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-xs font-bold", radius.avatar, colors.text.inverse, "shrink-0")}>
            {t.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={cn(typography.body.medium, "font-bold", colors.text.inverse)}>{t.displayName}</span>
              <span className={cn("text-[10px]", colors.text.muted)}>@{t.username}</span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} className={cn("w-3 h-3", s <= t.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600")} />
                ))}
              </div>
              <span className={cn("text-[9px] bg-zinc-800 px-1.5 py-0.5", radius.badge, colors.text.muted, "uppercase font-bold")}>{t.category}</span>
              {t.isSuccessStory && <span className={cn("text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5", radius.badge, "font-bold")}>Success Story</span>}
              {t.isFeatured && <span className={cn("text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5", radius.badge, "font-bold")}>Featured</span>}
            </div>
          </div>
        </div>
        <span className={cn("px-2 py-0.5 text-[8px] font-black uppercase", radius.badge, {
          "bg-emerald-500/10 text-emerald-400": t.status === "PUBLISHED",
          "bg-amber-500/10 text-amber-400": t.status === "UNDER_REVIEW",
          "bg-red-500/10 text-red-400": t.status === "REJECTED",
          "bg-blue-500/10 text-blue-400": t.status === "SUBMITTED",
          "bg-zinc-800 text-zinc-500": !["PUBLISHED","UNDER_REVIEW","REJECTED","SUBMITTED"].includes(t.status),
        })}>{t.status}</span>
      </div>
      <div>
        <h4 className={cn(typography.body.medium, "font-bold", colors.text.inverse)}>{t.title}</h4>
        <p className={cn(typography.body.small, colors.text.muted, "mt-1 leading-relaxed")}>{t.content}</p>
      </div>
      {t.socialMedia && t.socialMedia.length > 0 && !t.identityPreferences.hideSocialMedia && (
        <div className="flex flex-wrap gap-2">
          {t.socialMedia.map(sm => (
            <span key={sm.platform} className={cn("text-[9px] bg-zinc-800 px-2 py-1", radius.lg, colors.text.muted)}>{sm.platform}: @{sm.username}</span>
          ))}
        </div>
      )}
      {t.moderationNote && (
        <div className={cn("p-3 bg-zinc-950", colors.border.DEFAULT, radius.xl)}>
          <span className={cn("text-[9px] font-bold", colors.text.secondary, "block")}>Moderation Note:</span>
          <p className={cn("text-[10px]", colors.text.muted, "mt-0.5")}>{t.moderationNote}</p>
        </div>
      )}
      {showActions && (
        <div className={cn("flex items-center gap-2 pt-2 border-t", colors.border.DEFAULT)}>
          {t.status !== "PUBLISHED" && (
            <button onClick={() => handleModerate(t.id, "PUBLISHED")} className={cn("flex items-center gap-1 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400", radius.xl, "text-[10px] font-bold transition-all")}><Check className="w-3 h-3" /> Approve & Publish</button>
          )}
          {t.status === "PUBLISHED" && (
            <button onClick={() => handleModerate(t.id, "ARCHIVED")} className={cn("flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700", colors.text.muted, radius.xl, "text-[10px] font-bold transition-all")}><Archive className="w-3 h-3" /> Archive</button>
          )}
          <button onClick={() => { setModalingTestimonial(t.id); setModerationNote(t.moderationNote || "") }} className={cn("flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700", colors.text.muted, radius.xl, "text-[10px] font-bold transition-all")}><Eye className="w-3 h-3" /> Moderate</button>
          <button onClick={() => updateTestimonial(t.id, { isFeatured: !t.isFeatured })} className={cn("flex items-center gap-1 px-3 py-1.5", radius.xl, "text-[10px] font-bold transition-all", t.isFeatured ? "bg-amber-500/10 text-amber-400" : "bg-zinc-800 text-zinc-400 hover:text-white")}><Sparkles className="w-3 h-3" /> {t.isFeatured ? "Unfeature" : "Feature"}</button>
          <button onClick={() => updateTestimonial(t.id, { isSuccessStory: !t.isSuccessStory })} className={cn("flex items-center gap-1 px-3 py-1.5", radius.xl, "text-[10px] font-bold transition-all", t.isSuccessStory ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800 text-zinc-400 hover:text-white")}><Target className="w-3 h-3" /> {t.isSuccessStory ? "Unmark" : "Success"}</button>
          <button onClick={() => deleteTestimonial(t.id)} className={cn("flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400", radius.xl, "text-[10px] font-bold transition-all")}><Trash2 className="w-3 h-3" /> Delete</button>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className={cn(typography.headline.medium, colors.text.inverse, "font-black uppercase tracking-wider")}>Testimonial Center</h2>
          <p className={cn(typography.body.small, colors.text.muted, "mt-1")}>Kelola testimonial pengguna, moderasi, dan publikasi social proof.</p>
        </div>
      </div>

      <div className={cn("flex gap-1.5 overflow-x-auto no-scrollbar border-b pb-3", colors.border.DEFAULT)}>
        {subTabs.map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn("flex items-center gap-2 px-4 py-2", radius.xl, typography.body.small, "font-bold transition-all whitespace-nowrap", active
                ? "bg-sky-500/10 border border-sky-500/20 text-sky-400"
                : `${colors.text.muted} hover:text-white hover:bg-zinc-800/50`
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className={cn("bg-red-500", colors.text.inverse, "text-[8px] font-black px-1.5 py-0.5", radius.badge)}>{tab.badge}</span>
              )}
            </button>
          )
        })}
      </div>

      {activeTab === "overview" && (
        <TestimonialOverview
          testimonials={testimonials}
          published={published}
          pending={pending}
          rejected={rejected}
          featured={featured}
          avgRating={avgRating}
          adminUsers={adminUsers}
          usersAlreadySubmitted={usersAlreadySubmitted}
          eligibleUsers={eligibleUsers}
          participationRate={participationRate}
          renderTestimonialCard={renderTestimonialCard}
        />
      )}

      {activeTab === "pending" && (
        <TestimonialPendingList
          pending={pending}
          renderTestimonialCard={renderTestimonialCard}
        />
      )}

      {activeTab === "published" && (
        <TestimonialPublishedList
          published={published}
          renderTestimonialCard={renderTestimonialCard}
        />
      )}

      {activeTab === "featured" && (
        <TestimonialFeaturedList
          featured={featured}
          renderTestimonialCard={renderTestimonialCard}
        />
      )}

      {activeTab === "success-stories" && (
        <TestimonialSuccessStories
          successStories={successStories}
          renderTestimonialCard={renderTestimonialCard}
        />
      )}

      {activeTab === "analytics" && (
        <TestimonialAnalytics
          testimonials={testimonials}
          ratingDistribution={ratingDistribution}
          categoryCounts={categoryCounts}
        />
      )}

      {/* Moderation Modal */}
      <AnimatePresence>
        {modalingTestimonial && (
          <div className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", colors.background.overlay, "backdrop-blur-sm")}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className={cn("w-full max-w-md", colors.background.card, colors.border.DEFAULT, "rounded-3xl p-6 space-y-4")}>
              <h3 className={cn(typography.body.medium, "font-black", colors.text.inverse)}>Moderation Action</h3>
              <textarea
                value={moderationNote}
                onChange={e => setModerationNote(e.target.value)}
                placeholder="Add moderation note (optional)..."
                rows={3}
                className={cn("w-full bg-zinc-950", colors.border.DEFAULT, radius.xl, "px-4 py-3 text-xs", colors.text.inverse, "outline-none focus:border-sky-500")}
              />
              <div className="flex gap-2">
                <button onClick={() => handleModerate(modalingTestimonial, "APPROVED")} className={cn("flex-1 bg-emerald-600 hover:bg-emerald-500", colors.text.inverse, radius.xl, "py-2 text-xs font-bold")}>Approve</button>
                <button onClick={() => handleModerate(modalingTestimonial, "REJECTED")} className={cn("flex-1 bg-red-600 hover:bg-red-500", colors.text.inverse, radius.xl, "py-2 text-xs font-bold")}>Reject</button>
                <button onClick={() => setModalingTestimonial(null)} className={cn("flex-1 bg-zinc-800 hover:bg-zinc-700", colors.text.muted, radius.xl, "py-2 text-xs font-bold")}>Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
