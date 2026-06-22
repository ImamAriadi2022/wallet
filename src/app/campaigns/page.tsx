"use client"

import React, { useState } from "react"
import { useApp } from "@/context/AppContext"
import { motion } from "framer-motion"
import Link from "next/link"
import { BarChart3, MessageSquareQuote, Vote, Sparkles, Calendar, Check, Clock, ArrowRight } from "lucide-react"
import type { CampaignType } from "@/types"

const campaignInfo: Record<CampaignType, { icon: React.ElementType; emoji: string; color: string }> = {
  FEEDBACK: { icon: BarChart3, emoji: "📝", color: "from-blue-600 to-indigo-600" },
  TESTIMONIAL: { icon: MessageSquareQuote, emoji: "⭐", color: "from-amber-600 to-orange-600" },
  ROADMAP_VOTING: { icon: Vote, emoji: "🗳️", color: "from-violet-600 to-purple-600" },
  FUTURE: { icon: Sparkles, emoji: "✨", color: "from-emerald-600 to-teal-600" },
}

export default function CampaignsPage() {
  const { currentUser, campaigns, userCampaignInteractions, hasUserSubmittedForCampaign } = useApp()
  const [tab, setTab] = useState<"active" | "snoozed" | "completed">("active")

  const now = new Date().toISOString()
  const userInteractions = userCampaignInteractions.filter(i => i.userId === currentUser.username)

  const activeCampaigns = campaigns.filter(c => c.status === "ACTIVE" && c.startsAt <= now && c.endsAt >= now)
  const snoozedCampaigns = campaigns.filter(c => userInteractions.some(i => i.campaignId === c.id && i.status === "REMIND_LATER"))
  const completedCampaigns = campaigns.filter(c =>
    userInteractions.some(i => i.campaignId === c.id && i.status === "COMPLETED") ||
    hasUserSubmittedForCampaign(c, currentUser.username)
  )

  const tabs = [
    { id: "active" as const, label: "Aktif", badge: activeCampaigns.length },
    { id: "snoozed" as const, label: "Ditunda", badge: snoozedCampaigns.length },
    { id: "completed" as const, label: "Selesai", badge: completedCampaigns.length },
  ]

  const renderCampaignCard = (c: typeof campaigns[0], showAction = true) => {
    const info = campaignInfo[c.type]
    const Icon = info.icon
    const submitted = hasUserSubmittedForCampaign(c, currentUser.username)
    return (
      <div key={c.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-white`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-white">{c.title}</h4>
            <p className="text-[10px] text-zinc-400 mt-0.5">{c.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-zinc-500">
          <Calendar className="w-3 h-3" />
          <span>{new Date(c.startsAt).toLocaleDateString("id-ID")} - {new Date(c.endsAt).toLocaleDateString("id-ID")}</span>
        </div>
        {showAction && !submitted && (
          <Link href={c.link} className="flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors">
            <span>{c.type === "FEEDBACK" ? "Isi Survey" : c.type === "TESTIMONIAL" ? "Beri Testimoni" : "Vote Sekarang"}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        )}
        {submitted && (
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
            <Check className="w-3.5 h-3.5" />
            <span>Selesai</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/*
      <div className="space-y-2">
        <h2 className="text-2xl font-black text-white flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-sky-500" />
          Participation Center
        </h2>
        <p className="text-sm text-zinc-400">Lihat campaign aktif, ditunda, dan yang sudah selesai.</p>
      </div>
      */}

      <div className="flex gap-2 border-b border-zinc-800 pb-3">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${tab === t.id ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" : "text-zinc-400 hover:text-white"}`}>
            {t.label}
            {t.badge > 0 && <span className="ml-1.5 bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded text-[9px]">{t.badge}</span>}
          </button>
        ))}
      </div>

      {tab === "active" && (
        <div className="space-y-4">
          {activeCampaigns.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-2">
              <Check className="w-8 h-8 text-emerald-500 mx-auto" />
              <p className="text-xs text-zinc-500 font-bold">Tidak ada campaign aktif saat ini.</p>
            </div>
          ) : activeCampaigns.map(c => renderCampaignCard(c))}
        </div>
      )}

      {tab === "snoozed" && (
        <div className="space-y-4">
          {snoozedCampaigns.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
              <p className="text-xs text-zinc-500 font-bold">Belum ada campaign yang ditunda.</p>
            </div>
          ) : snoozedCampaigns.map(c => renderCampaignCard(c))}
        </div>
      )}

      {tab === "completed" && (
        <div className="space-y-4">
          {completedCampaigns.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
              <p className="text-xs text-zinc-500 font-bold">Belum ada campaign yang selesai.</p>
            </div>
          ) : completedCampaigns.map(c => renderCampaignCard(c, false))}
        </div>
      )}
    </div>
  )
}
