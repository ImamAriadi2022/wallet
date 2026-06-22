"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageSquareQuote, Star, ThumbsUp, ThumbsDown, BarChart3,
  Plus, Trash2, Check, X, Eye, EyeOff, Archive, RotateCcw,
  Sparkles, Target, TrendingUp, Users, Shield,
} from "lucide-react"
import type { Testimonial, TestimonialStatus } from "@/types"

type TbTab = "overview" | "pending" | "published" | "featured" | "analytics" | "success-stories"

export default function TestimonialCenter() {
  const { testimonials, updateTestimonialStatus, updateTestimonial, deleteTestimonial } = useApp()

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
  const mockTotalUsers = 8
  const eligibleUsers = mockTotalUsers - usersAlreadySubmitted
  const participationRate = mockTotalUsers > 0 ? Math.round((usersAlreadySubmitted / mockTotalUsers) * 100) : 0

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
    <div key={t.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {t.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">{t.displayName}</span>
              <span className="text-[10px] text-zinc-500">@{t.username}</span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} className={`w-3 h-3 ${s <= t.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />
                ))}
              </div>
              <span className="text-[9px] bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400 uppercase font-bold">{t.category}</span>
              {t.isSuccessStory && <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">Success Story</span>}
              {t.isFeatured && <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-bold">Featured</span>}
            </div>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
          t.status === "PUBLISHED" ? "bg-emerald-500/10 text-emerald-400" :
          t.status === "UNDER_REVIEW" ? "bg-amber-500/10 text-amber-400" :
          t.status === "REJECTED" ? "bg-red-500/10 text-red-400" :
          t.status === "SUBMITTED" ? "bg-blue-500/10 text-blue-400" :
          "bg-zinc-800 text-zinc-500"
        }`}>{t.status}</span>
      </div>
      <div>
        <h4 className="text-sm font-bold text-white">{t.title}</h4>
        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{t.content}</p>
      </div>
      {t.socialMedia && t.socialMedia.length > 0 && !t.identityPreferences.hideSocialMedia && (
        <div className="flex flex-wrap gap-2">
          {t.socialMedia.map(sm => (
            <span key={sm.platform} className="text-[9px] bg-zinc-800 px-2 py-1 rounded-lg text-zinc-400">{sm.platform}: @{sm.username}</span>
          ))}
        </div>
      )}
      {t.moderationNote && (
        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
          <span className="text-[9px] font-bold text-zinc-500 block">Moderation Note:</span>
          <p className="text-[10px] text-zinc-400 mt-0.5">{t.moderationNote}</p>
        </div>
      )}
      {showActions && (
        <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
          {t.status !== "PUBLISHED" && (
            <button onClick={() => handleModerate(t.id, "PUBLISHED")} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[10px] font-bold transition-all"><Check className="w-3 h-3" /> Approve & Publish</button>
          )}
          {t.status === "PUBLISHED" && (
            <button onClick={() => handleModerate(t.id, "ARCHIVED")} className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-xl text-[10px] font-bold transition-all"><Archive className="w-3 h-3" /> Archive</button>
          )}
          <button onClick={() => { setModalingTestimonial(t.id); setModerationNote(t.moderationNote || "") }} className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-xl text-[10px] font-bold transition-all"><Eye className="w-3 h-3" /> Moderate</button>
          <button onClick={() => updateTestimonial(t.id, { isFeatured: !t.isFeatured })} className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${t.isFeatured ? "bg-amber-500/10 text-amber-400" : "bg-zinc-800 text-zinc-400 hover:text-white"}`}><Sparkles className="w-3 h-3" /> {t.isFeatured ? "Unfeature" : "Feature"}</button>
          <button onClick={() => updateTestimonial(t.id, { isSuccessStory: !t.isSuccessStory })} className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${t.isSuccessStory ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800 text-zinc-400 hover:text-white"}`}><Target className="w-3 h-3" /> {t.isSuccessStory ? "Unmark" : "Success"}</button>
          <button onClick={() => deleteTestimonial(t.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-[10px] font-bold transition-all"><Trash2 className="w-3 h-3" /> Delete</button>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-wider">Testimonial Center</h2>
          <p className="text-xs text-zinc-400 mt-1">Kelola testimonial pengguna, moderasi, dan publikasi social proof.</p>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar border-b border-zinc-800 pb-3">
        {subTabs.map((tab) => {
          const active = activeTab === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? "bg-sky-500/10 border border-sky-500/20 text-sky-400"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="bg-red-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">{tab.badge}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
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
                <div className="mt-3"><span className="text-[9px] uppercase font-black text-zinc-500">Total User</span><h3 className="text-2xl font-black text-white mt-1">{mockTotalUsers}</h3></div>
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
      )}

      {/* PENDING REVIEW */}
      {activeTab === "pending" && (
        <div className="space-y-4">
          {pending.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Tidak ada testimonial yang perlu direview.</p></div>
          ) : pending.map(t => renderTestimonialCard(t))}
        </div>
      )}

      {/* PUBLISHED */}
      {activeTab === "published" && (
        <div className="space-y-4">
          {published.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Belum ada testimonial yang dipublikasikan.</p></div>
          ) : published.map(t => renderTestimonialCard(t))}
        </div>
      )}

      {/* FEATURED */}
      {activeTab === "featured" && (
        <div className="space-y-4">
          {featured.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Belum ada testimonial yang difeature.</p></div>
          ) : featured.map(t => renderTestimonialCard(t))}
        </div>
      )}

      {/* SUCCESS STORIES */}
      {activeTab === "success-stories" && (
        <div className="space-y-4">
          {successStories.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center"><p className="text-xs text-zinc-500 font-bold">Belum ada success story.</p></div>
          ) : successStories.map(t => renderTestimonialCard(t))}
        </div>
      )}

      {/* ANALYTICS */}
      {activeTab === "analytics" && (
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
      )}

      {/* Moderation Modal */}
      <AnimatePresence>
        {modalingTestimonial && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-black text-white">Moderation Action</h3>
              <textarea
                value={moderationNote}
                onChange={e => setModerationNote(e.target.value)}
                placeholder="Add moderation note (optional)..."
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-sky-500"
              />
              <div className="flex gap-2">
                <button onClick={() => handleModerate(modalingTestimonial, "APPROVED")} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2 text-xs font-bold">Approve</button>
                <button onClick={() => handleModerate(modalingTestimonial, "REJECTED")} className="flex-1 bg-red-600 hover:bg-red-500 text-white rounded-xl py-2 text-xs font-bold">Reject</button>
                <button onClick={() => setModalingTestimonial(null)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-xl py-2 text-xs font-bold">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
