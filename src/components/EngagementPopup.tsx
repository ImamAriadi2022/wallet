"use client"

import React, { useRef } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { BarChart3, MessageSquareQuote, Vote, Sparkles, ArrowRight } from "lucide-react"
import type { CampaignType } from "@/types"

const campaignIcons: Record<CampaignType, { icon: React.ElementType; emoji: string; color: string }> = {
  FEEDBACK: { icon: BarChart3, emoji: "📝", color: "from-blue-600 to-indigo-600" },
  TESTIMONIAL: { icon: MessageSquareQuote, emoji: "⭐", color: "from-amber-600 to-orange-600" },
  ROADMAP_VOTING: { icon: Vote, emoji: "🗳️", color: "from-violet-600 to-purple-600" },
  FUTURE: { icon: Sparkles, emoji: "✨", color: "from-emerald-600 to-teal-600" },
}

export default function EngagementPopup({ onClose }: { onClose: () => void }) {
  const {
    currentUser, getNextCampaignForUser, hasUserSubmittedForCampaign,
    setUserCampaignInteraction, logCampaignStarted, logReminderAction
  } = useApp()
  const router = useRouter()
  const logged = useRef(false)

  const campaign = getNextCampaignForUser(currentUser.username)
  if (!campaign) return null

  const submitted = hasUserSubmittedForCampaign(campaign, currentUser.username)
  if (submitted) return null

  if (!logged.current) {
    logged.current = true
    logReminderAction(campaign.id, currentUser.username, "VIEWED")
  }

  const info = campaignIcons[campaign.type]
  const Icon = info.icon

  const handleNow = () => {
    logCampaignStarted(campaign.id)
    logReminderAction(campaign.id, currentUser.username, "CLICKED")
    setUserCampaignInteraction(campaign.id, currentUser.username, "COMPLETED")
    onClose()
    router.push(campaign.link)
  }

  const handleLater = () => {
    setUserCampaignInteraction(campaign.id, currentUser.username, "REMIND_LATER")
    onClose()
  }

  const handleDismiss = () => {
    setUserCampaignInteraction(campaign.id, currentUser.username, "DISMISSED")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-white shadow-lg`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">
              {info.emoji} {campaign.type === "FEEDBACK" ? "Kami Ingin Mendengar Pendapat Anda" : campaign.type === "TESTIMONIAL" ? "Bagikan Pengalaman Anda" : "Vote Fitur Selanjutnya"}
            </h3>
          </div>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">{campaign.description}</p>

        <div className="flex items-center gap-2 text-[10px] text-zinc-500">
          <span className="bg-zinc-800 px-2 py-0.5 rounded font-bold">{campaign.type.replace(/_/g, " ")}</span>
          <span>Berakhir {new Date(campaign.endsAt).toLocaleDateString("id-ID")}</span>
        </div>

        <div className="flex gap-2 pt-1">
          <button onClick={handleNow} className="flex-1 bg-sky-600 hover:bg-sky-500 text-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-sky-600/20">
            <span>{campaign.type === "FEEDBACK" ? "Isi Sekarang" : campaign.type === "TESTIMONIAL" ? "Beri Testimoni" : "Vote Sekarang"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button onClick={handleLater} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 py-3 rounded-xl text-xs font-bold transition-all">
            Mungkin Nanti
          </button>
        </div>

        <div className="text-center">
          <button onClick={handleDismiss} className="text-[10px] text-zinc-600 hover:text-zinc-400 font-bold transition-colors">
            Jangan tampilkan lagi
          </button>
        </div>
      </motion.div>
    </div>
  )
}
