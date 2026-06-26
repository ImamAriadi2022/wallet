"use client"

import Link from "next/link"
import { Calendar, Check, ArrowRight, BarChart3, MessageSquareQuote, Vote, Sparkles } from "lucide-react"
import type { Campaign } from "@/types"
import { campaignColors } from "../types"

const campaignIcons: Record<string, React.ElementType> = {
  FEEDBACK: BarChart3,
  TESTIMONIAL: MessageSquareQuote,
  ROADMAP_VOTING: Vote,
  FUTURE: Sparkles,
}

interface Props {
  campaign: Campaign
  submitted: boolean
  showAction?: boolean
}

export default function CampaignCard({ campaign, submitted, showAction = true }: Props) {
  const Icon = campaignIcons[campaign.type] || Sparkles
  const color = campaignColors[campaign.type] || "from-zinc-600 to-zinc-600"

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-white">{campaign.title}</h4>
          <p className="text-[10px] text-zinc-400 mt-0.5">{campaign.description}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-zinc-500">
        <Calendar className="w-3 h-3" />
        <span>{new Date(campaign.startsAt).toLocaleDateString("id-ID")} - {new Date(campaign.endsAt).toLocaleDateString("id-ID")}</span>
      </div>
      {showAction && !submitted && (
        <Link
          href={campaign.link}
          className="flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors"
        >
          <span>{campaign.type === "FEEDBACK" ? "Isi Survey" : campaign.type === "TESTIMONIAL" ? "Beri Testimoni" : "Vote Sekarang"}</span>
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
