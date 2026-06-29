"use client"

import { motion } from "framer-motion"
import { BookOpen } from "lucide-react"
import { Trip } from "@/types"
import { formatShortDate } from "@/lib/formatter"

interface KnowledgeBaseDirectoryProps {
  allReviews: Trip[]
}

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 120, damping: 20 } },
}

export default function KnowledgeBaseDirectory({ allReviews }: KnowledgeBaseDirectoryProps) {
  if (allReviews.length === 0) return null

  return (
    <motion.div variants={itemVariants} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
      <h3 className="text-sm font-black uppercase text-zinc-900 dark:text-white tracking-wider flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-violet-500" />
        Direktori Evaluasi &amp; Pembelajaran Perjalanan Global
      </h3>
      <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-semibold leading-relaxed mt-0.5">
        Daftar pelajaran berharga dan ulasan vendor dari perjalanan masa lalu untuk referensi perencanaan trip berikutnya.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {allReviews.map(trip => (
          <div key={trip.id} className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-4.5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-xs text-zinc-900 dark:text-white">{trip.title} ({trip.destination})</span>
              <span className="text-[9px] text-zinc-400 font-semibold">{formatShortDate(trip.startDate)}</span>
            </div>
            
            {trip.review?.summary && (
              <div className="bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                <span className="text-[8px] font-black uppercase text-zinc-400 block mb-0.5">Ringkasan</span>
                <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">{trip.review.summary}</p>
              </div>
            )}

            {trip.review?.lessonsLearned && (
              <div className="bg-violet-500/5 p-3 rounded-xl border border-violet-500/10">
                <span className="text-[8px] font-black uppercase text-violet-500 block mb-0.5">Lessons Learned</span>
                <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">{trip.review.lessonsLearned}</p>
              </div>
            )}

            {trip.knowledgeBase && trip.knowledgeBase.length > 0 && (
              <div className="space-y-1.5 pt-1.5">
                <span className="text-[8px] font-black uppercase text-zinc-400 block">Ulasan Tempat</span>
                {trip.knowledgeBase.map(kb => (
                  <div key={kb.id} className="flex justify-between items-center text-[10px] font-semibold text-zinc-550 bg-white dark:bg-zinc-900/40 p-1.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <span>{kb.title} ({kb.category})</span>
                    <span className="text-amber-500 font-bold">★ {kb.rating}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  )
}
