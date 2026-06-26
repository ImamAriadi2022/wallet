"use client"

import React from "react"
import { useApp } from "@/context/AppContext"
import {
  BarChart3, MessageSquareQuote, Vote, Sparkles,
  Eye, EyeOff, Trash2, Calendar, Clock, Users,
} from "lucide-react"
import type { Campaign, CampaignType } from "@/types"

const campaignTypeIcons: Record<CampaignType, React.ElementType> = {
  FEEDBACK: BarChart3,
  TESTIMONIAL: MessageSquareQuote,
  ROADMAP_VOTING: Vote,
  FUTURE: Sparkles,
}

const campaignTypeColors: Record<CampaignType, string> = {
  FEEDBACK: "text-blue-400 bg-blue-500/10",
  TESTIMONIAL: "text-amber-400 bg-amber-500/10",
  ROADMAP_VOTING: "text-violet-400 bg-violet-500/10",
  FUTURE: "text-emerald-400 bg-emerald-500/10",
}

interface CampaignCompletedListProps {
  campaigns: Campaign[]
}

export default function CampaignCompletedList({ campaigns }: CampaignCompletedListProps) {
  const { campaignAnalytics, updateCampaign, deleteCampaign } = useApp()

  if (campaigns.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
        <p className="text-xs text-zinc-500 font-bold">Belum ada campaign selesai.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {campaigns.map((c) => {
        const Icon = campaignTypeIcons[c.type]
        const typeColor = campaignTypeColors[c.type]
        const analytics = campaignAnalytics.find(a => a.campaignId === c.id)
        return (
          <div key={c.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${typeColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{c.title}</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{c.description}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                c.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" :
                c.status === "SCHEDULED" ? "bg-amber-500/10 text-amber-400" :
                c.status === "COMPLETED" ? "bg-blue-500/10 text-blue-400" :
                "bg-zinc-800 text-zinc-500"
              }`}>{c.status}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 uppercase font-bold">{c.type}</span>
              <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">{c.audience.replace(/_/g, " ")}</span>
              <span className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">Priority {c.priority}</span>
            </div>
            <div className="flex items-center gap-4 text-[10px] text-zinc-500">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {c.startsAt.slice(0, 10)}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {c.frequency.replace(/_/g, " ")}</span>
              {analytics && (
                <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {analytics.views} views</span>
              )}
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
              <button onClick={() => updateCampaign(c.id, { status: "ACTIVE" })} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[10px] font-bold"><Eye className="w-3 h-3" /> Reactivate</button>
              <button onClick={() => updateCampaign(c.id, { status: c.status === "ARCHIVED" ? "COMPLETED" : "ARCHIVED" })} className="flex items-center gap-1 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 rounded-xl text-[10px] font-bold"><EyeOff className="w-3 h-3" /> {c.status === "ARCHIVED" ? "Unarchive" : "Archive"}</button>
              <button onClick={() => deleteCampaign(c.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-[10px] font-bold"><Trash2 className="w-3 h-3" /> Delete</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
