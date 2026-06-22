"use client"

import React, { useState, useEffect } from "react"
import { useApp } from "@/context/AppContext"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { BarChart3, MessageSquareQuote, Vote, Sparkles, X, ArrowRight } from "lucide-react"
import type { CampaignType } from "@/types"

const bannerConfig: Record<CampaignType, { emoji: string; label: string; color: string }> = {
  FEEDBACK: { emoji: "📝", label: "Survey Sedang Berlangsung", color: "border-blue-500/20 bg-blue-950/20" },
  TESTIMONIAL: { emoji: "⭐", label: "Bagikan Pengalaman Anda", color: "border-amber-500/20 bg-amber-950/20" },
  ROADMAP_VOTING: { emoji: "🗳️", label: "Voting Fitur Sedang Berlangsung", color: "border-violet-500/20 bg-violet-950/20" },
  FUTURE: { emoji: "✨", label: "Campaign Baru", color: "border-emerald-500/20 bg-emerald-950/20" },
}

export default function CampaignBanner() {
  const { currentUser, getNextCampaignForUser, hasUserSubmittedForCampaign, setUserCampaignInteraction, userCampaignInteractions } = useApp()
  const router = useRouter()
  const [dismissed, setDismissed] = useState<string[]>([])

  const campaign = getNextCampaignForUser(currentUser.username)
  const submitted = campaign ? hasUserSubmittedForCampaign(campaign, currentUser.username) : false

  if (!campaign || submitted) return null

  const alreadyDismissed = dismissed.includes(campaign.id) || userCampaignInteractions.find(i => i.campaignId === campaign.id && i.userId === currentUser.username && (i.status === "DISMISSED" || i.status === "COMPLETED"))
  if (alreadyDismissed) return null

  const config = bannerConfig[campaign.type]

  const handleClick = () => {
    setUserCampaignInteraction(campaign.id, currentUser.username, "COMPLETED")
    router.push(campaign.link)
  }

  return (
    <div className="relative px-4 sm:px-6 lg:px-8 pt-3">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex items-center justify-between px-4 py-2.5 rounded-xl border ${config.color} backdrop-blur-sm`}
      >
        <button onClick={handleClick} className="flex items-center gap-2 text-left flex-1">
          <span className="text-sm">{config.emoji}</span>
          <span className="text-xs font-bold text-zinc-200">
            {config.label} — {campaign.title}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
        </button>
        <button
          onClick={() => {
            setDismissed(prev => [...prev, campaign.id])
            setUserCampaignInteraction(campaign.id, currentUser.username, "DISMISSED")
          }}
          className="text-zinc-500 hover:text-white transition-colors shrink-0 ml-2"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  )
}
