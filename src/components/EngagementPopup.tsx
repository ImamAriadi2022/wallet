"use client"

import React, { useRef } from "react"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { BarChart3, MessageSquareQuote, Vote, Sparkles, ArrowRight } from "lucide-react"
import type { CampaignType } from "@/types"
import { cn } from "@/design-system/shared/utilities/cn"
import { colors } from "@/design-system/desktop/user/theme/colors"
import { radius } from "@/design-system/desktop/user/theme/radius"
import { shadows } from "@/design-system/desktop/user/theme/shadows"
import { zIndex } from "@/design-system/desktop/user/theme/z-index"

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
    <div className={cn("fixed inset-0 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm", zIndex.modal)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={cn("w-full max-w-md bg-zinc-900 border border-zinc-800 p-6 space-y-5", radius["3xl"], shadows.modal)}
      >
        <div className="flex items-center gap-3">
          <div className={cn("w-12 h-12 flex items-center justify-center bg-gradient-to-br", radius.xl, shadows.lg, colors.text.inverse, info.color)}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className={cn("text-sm font-black", colors.text.inverse)}>
              {info.emoji} {campaign.type === "FEEDBACK" ? "Kami Ingin Mendengar Pendapat Anda" : campaign.type === "TESTIMONIAL" ? "Bagikan Pengalaman Anda" : "Vote Fitur Selanjutnya"}
            </h3>
          </div>
        </div>

        <p className={cn("text-xs leading-relaxed", colors.text.muted)}>{campaign.description}</p>

        <div className={cn("flex items-center gap-2 text-[10px]", colors.text.secondary)}>
          <span className="bg-zinc-800 px-2 py-0.5 rounded font-bold">{campaign.type.replace(/_/g, " ")}</span>
          <span>Berakhir {new Date(campaign.endsAt).toLocaleDateString("id-ID")}</span>
        </div>

        <div className="flex gap-2 pt-1">
          <button onClick={handleNow} className={cn("flex-1 bg-sky-600 hover:bg-sky-500 py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sky-600/20", radius.xl, shadows.lg, colors.text.inverse)}>
            <span>{campaign.type === "FEEDBACK" ? "Isi Sekarang" : campaign.type === "TESTIMONIAL" ? "Beri Testimoni" : "Vote Sekarang"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button onClick={handleLater} className={cn("flex-1 bg-zinc-800 hover:bg-zinc-700 py-3 text-xs font-bold transition-all", radius.xl, colors.text.muted)}>
            Mungkin Nanti
          </button>
        </div>

        <div className="text-center">
          <button onClick={handleDismiss} className={cn("text-[10px] hover:text-zinc-400 font-bold transition-colors", colors.text.secondary)}>
            Jangan tampilkan lagi
          </button>
        </div>
      </motion.div>
    </div>
  )
}
