"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { Star, MessageSquareQuote, ChevronLeft, ChevronRight, Quote, Sparkles, Target } from "lucide-react"

export default function TestimonialsPage() {
  const { testimonials } = useApp()
  const published = testimonials.filter(t => t.status === "PUBLISHED" && t.identityPreferences?.allowPublicDisplay)
  const featured = published.filter(t => t.isFeatured)
  const successStories = published.filter(t => t.isSuccessStory)

  const [carouselIdx, setCarouselIdx] = useState(0)
  const [filterCat, setFilterCat] = useState<string | null>(null)

  const categories = Array.from(new Set(published.map(t => t.category)))
  const filtered = filterCat ? published.filter(t => t.category === filterCat) : published

  return (
    <div className="min-h-screen bg-zinc-955 py-10 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-12">

        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-sky-500/10 flex items-center justify-center mx-auto">
            <MessageSquareQuote className="w-8 h-8 text-sky-400" />
          </div>
          <h1 className="text-3xl font-black text-white">What Our Users Say</h1>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto">
            Real experiences from real people who use NEXAI OS to manage their finances, goals, and productivity.
          </p>
        </div>

        {/* Success Stories Highlight */}
        {successStories.length > 0 && (
          <div className="bg-gradient-to-r from-emerald-950/30 to-sky-950/30 border border-emerald-800/20 rounded-3xl p-8 space-y-6">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-black text-white">Success Stories</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {successStories.slice(0, 3).map(t => (
                <div key={t.id} className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    {t.identityPreferences.showProfilePhoto && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-[10px] font-bold text-white">{t.avatar}</div>
                    )}
                    <div>
                      <span className="text-xs font-bold text-white">{t.identityPreferences.showFullName ? t.displayName : `@${t.username}`}</span>
                      <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-2.5 h-2.5 ${i < t.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />)}</div>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">{t.content}</p>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold inline-block">Success Story</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Featured Carousel */}
        {featured.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg font-black text-white">Featured Testimonials</h2>
            </div>
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={carouselIdx}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 md:p-8 space-y-4"
                >
                  <Quote className="w-8 h-8 text-sky-500/30" />
                  <div className="flex items-center gap-3">
                    {featured[carouselIdx].identityPreferences.showProfilePhoto && (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white">{featured[carouselIdx].avatar}</div>
                    )}
                    <div>
                      <span className="text-sm font-bold text-white">{featured[carouselIdx].identityPreferences.showFullName ? featured[carouselIdx].displayName : `@${featured[carouselIdx].username}`}</span>
                      <div className="flex gap-0.5 mt-0.5">
                        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-3 h-3 ${i < featured[carouselIdx].rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />)}
                      </div>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-white">{featured[carouselIdx].title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{featured[carouselIdx].content}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 uppercase font-bold">{featured[carouselIdx].category}</span>
                    {featured[carouselIdx].socialMedia && featured[carouselIdx].socialMedia.length > 0 && !featured[carouselIdx].identityPreferences.hideSocialMedia && featured[carouselIdx].socialMedia.map(sm => (
                      <a key={sm.platform} href={sm.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-sky-400 hover:underline">{sm.platform}</a>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
              {featured.length > 1 && (
                <div className="flex justify-center gap-2 mt-4">
                  <button onClick={() => setCarouselIdx(prev => (prev - 1 + featured.length) % featured.length)} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-zinc-400 transition-all"><ChevronLeft className="w-4 h-4" /></button>
                  <div className="flex items-center gap-1">
                    {featured.map((_, idx) => (
                      <button key={idx} onClick={() => setCarouselIdx(idx)} className={`w-2 h-2 rounded-full transition-all ${idx === carouselIdx ? "bg-sky-400 w-4" : "bg-zinc-700"}`} />
                    ))}
                  </div>
                  <button onClick={() => setCarouselIdx(prev => (prev + 1) % featured.length)} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-zinc-400 transition-all"><ChevronRight className="w-4 h-4" /></button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilterCat(null)} className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all border ${!filterCat ? "bg-sky-600 text-white border-sky-600" : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-sky-500"}`}>All</button>
          {categories.map(c => (
            <button key={c} onClick={() => setFilterCat(c)} className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all border ${filterCat === c ? "bg-sky-600 text-white border-sky-600" : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-sky-500"}`}>{c}</button>
          ))}
        </div>

        {/* Testimonial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t, idx) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3 hover:border-zinc-700 transition-all"
            >
              <div className="flex items-center gap-2">
                {t.identityPreferences.showProfilePhoto && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">{t.avatar}</div>
                )}
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-bold text-white truncate block">
                    {t.identityPreferences.showFullName ? t.displayName : t.identityPreferences.showUsernameOnly ? `@${t.username}` : t.displayName}
                  </span>
                  <div className="flex items-center gap-1">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-2.5 h-2.5 ${i < t.rating ? "text-yellow-400 fill-yellow-400" : "text-zinc-600"}`} />)}
                    </div>
                    <span className="text-[9px] text-zinc-500">{t.category}</span>
                  </div>
                </div>
              </div>
              <h4 className="text-sm font-bold text-white leading-tight">{t.title}</h4>
              <p className="text-xs text-zinc-400 leading-relaxed line-clamp-4">{t.content}</p>
              {t.socialMedia && t.socialMedia.length > 0 && !t.identityPreferences.hideSocialMedia && (
                <div className="flex gap-2 pt-1">
                  {t.socialMedia.slice(0, 2).map(sm => (
                    <span key={sm.platform} className="text-[9px] text-sky-400/70">{sm.platform}</span>
                  ))}
                </div>
              )}
              {t.isSuccessStory && <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-bold">Success Story</span>}
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 space-y-4">
            <MessageSquareQuote className="w-12 h-12 text-zinc-600 mx-auto" />
            <p className="text-sm text-zinc-500">Belum ada testimonial untuk kategori ini.</p>
          </div>
        )}
      </div>
    </div>
  )
}
